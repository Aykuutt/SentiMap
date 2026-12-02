"""Google Places (New) istemcisi ve rakip analizi testleri — ağ çağrıları sahte yanıtlarla taklit edilir."""
import os
import sys
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services import competitor_analyzer, places_client  # noqa: E402


def fake_response(payload, status=200):
    r = mock.Mock()
    r.ok = 200 <= status < 300
    r.status_code = status
    r.json.return_value = payload
    r.text = str(payload)
    return r


PLACE = {
    'id': 'abc123',
    'displayName': {'text': 'Moda Kahve'},
    'formattedAddress': 'Moda Cd. 1, Kadıköy/İstanbul',
    'shortFormattedAddress': 'Moda Cd. 1, Kadıköy',
    'location': {'latitude': 40.98, 'longitude': 29.02},
    'rating': 4.6,
    'userRatingCount': 812,
    'primaryType': 'cafe',
    'types': ['cafe', 'food'],
}


class PlacesClientTests(unittest.TestCase):
    def setUp(self):
        patcher = mock.patch.dict(os.environ, {'GOOGLE_PLACES_API_KEY': 'test-key'}, clear=False)
        patcher.start()
        self.addCleanup(patcher.stop)

    def test_missing_key_raises_503(self):
        with mock.patch.dict(os.environ, {}, clear=True):
            with self.assertRaises(places_client.PlacesError) as ctx:
                places_client.search_text('kahve')
        self.assertEqual(ctx.exception.status, 503)

    @mock.patch('app.services.places_client.requests.post')
    def test_search_text_uses_field_mask_and_maps_fields(self, post):
        post.return_value = fake_response({'places': [PLACE]})
        result = places_client.search_text('kahve kadıköy')
        headers = post.call_args.kwargs['headers']
        self.assertEqual(headers['X-Goog-Api-Key'], 'test-key')
        self.assertNotIn('reviews', headers['X-Goog-FieldMask'])  # liste aramasında pahalı alan istenmez
        self.assertEqual(result[0]['name'], 'Moda Kahve')
        self.assertEqual(result[0]['category'], 'Kafe')
        self.assertEqual(result[0]['total_ratings'], 812)

    @mock.patch('app.services.places_client.requests.post')
    def test_nearby_maps_category_to_types(self, post):
        post.return_value = fake_response({'places': []})
        places_client.search_nearby(41.0, 29.0, category='pizza')
        body = post.call_args.kwargs['json']
        self.assertEqual(body['includedTypes'], ['pizza_restaurant'])
        self.assertEqual(body['locationRestriction']['circle']['center'], {'latitude': 41.0, 'longitude': 29.0})

    @mock.patch('app.services.places_client.requests.get')
    def test_details_maps_reviews_newest_first(self, get):
        get.return_value = fake_response({
            **PLACE,
            'reviews': [
                {'rating': 5, 'text': {'text': 'Eski yorum'}, 'publishTime': '2025-01-01T00:00:00Z',
                 'authorAttribution': {'displayName': 'Ayşe'}, 'relativePublishTimeDescription': '1 yıl önce'},
                {'rating': 2, 'originalText': {'text': 'Yeni yorum'}, 'publishTime': '2026-11-01T00:00:00Z',
                 'authorAttribution': {'displayName': 'Can'}},
            ],
            'photos': [{'name': 'places/abc123/photos/p1', 'authorAttributions': [{'displayName': 'Fotoğrafçı'}]}],
        })
        d = places_client.details('abc123')
        self.assertEqual([r['text'] for r in d['reviews']], ['Yeni yorum', 'Eski yorum'])
        self.assertEqual(d['reviews'][1]['author_name'], 'Ayşe')
        self.assertEqual(d['photo']['name'], 'places/abc123/photos/p1')

    def test_rejects_unsafe_ids(self):
        with self.assertRaises(places_client.PlacesError):
            places_client.details('../secret')
        with self.assertRaises(places_client.PlacesError):
            places_client.photo_url('https://evil.example/x')

    @mock.patch('app.services.places_client.requests.post')
    def test_forbidden_key_gives_helpful_message(self, post):
        post.return_value = fake_response({'error': {'message': 'API not enabled'}}, status=403)
        with self.assertRaises(places_client.PlacesError) as ctx:
            places_client.search_text('kahve')
        self.assertIn('Places API (New)', str(ctx.exception))


class CompetitorAnalyzerTests(unittest.TestCase):
    @mock.patch.dict(os.environ, {'GOOGLE_PLACES_API_KEY': 'test-key'}, clear=True)
    @mock.patch('app.services.places_client.details')
    @mock.patch('app.services.places_client.search_nearby')
    def test_report_without_gemini_uses_real_review_terms(self, nearby, details):
        nearby.return_value = [
            {'id': 'me', 'name': 'Biz', 'rating': 4.2, 'total_ratings': 10},
            {'id': 'r1', 'name': 'Rakip', 'rating': 4.7, 'total_ratings': 50},
        ]
        details.side_effect = lambda pid: {'reviews': [
            {'text': 'Kahve çok lezzetli ama servis yavaş'} if pid == 'me' else {'text': 'Harika ve temiz'}
        ]}
        report = competitor_analyzer.generate_ranking_report('me', 'Biz', 4.2, 41.0, 29.0, 'Kafe')
        self.assertEqual(report['source'], 'local')
        self.assertEqual([b['name'] for b in report['ranking']], ['Rakip', 'Biz'])
        me = next(b for b in report['ranking'] if b['is_target'])
        self.assertTrue(me['pros'][0].startswith('Lezzetli'))
        self.assertTrue(me['cons'][0].startswith('Yavaş'))
        self.assertIn('ortalamasının', report['regional_summary'])


    @mock.patch.dict(os.environ, {'GOOGLE_PLACES_API_KEY': 'test-key'}, clear=True)
    @mock.patch('app.services.places_client.details')
    @mock.patch('app.services.places_client.search_nearby')
    def test_ties_ranked_by_review_count_and_target_gets_its_count(self, nearby, details):
        nearby.return_value = [{'id': 'r1', 'name': 'Rakip', 'rating': 4.5, 'total_ratings': 2335}]
        details.side_effect = lambda pid: {'reviews': [], 'rating': 4.5, 'total_ratings': 528} if pid == 'me' else {'reviews': []}
        report = competitor_analyzer.generate_ranking_report('me', 'Biz', 4.5, 41.0, 29.0, 'Kafe')
        self.assertEqual([b['name'] for b in report['ranking']], ['Rakip', 'Biz'])
        self.assertEqual(report['ranking'][1]['total_ratings'], 528)


if __name__ == '__main__':
    unittest.main()
