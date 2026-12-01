"""QR geri bildirim API testleri (bellek içi SQLite)."""
import os
import sys
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


class FeedbackApiTests(unittest.TestCase):
    def setUp(self):
        env = mock.patch.dict(os.environ, {'DATABASE_URL': 'sqlite://'})
        env.start()
        self.addCleanup(env.stop)
        from app import create_app  # DATABASE_URL ayarlandıktan sonra

        self.client = create_app().test_client()
        r = self.client.post('/api/feedback/pages', json={'name': 'Moda Kahve', 'category': 'Kafe'})
        self.assertEqual(r.status_code, 201)
        self.page = r.get_json()

    def entries(self, token):
        return self.client.get(f"/api/feedback/pages/{self.page['code']}/entries", headers={'X-Owner-Token': token})

    def test_public_info_hides_owner_token(self):
        info = self.client.get(f"/api/feedback/pages/{self.page['code']}").get_json()
        self.assertEqual(info['name'], 'Moda Kahve')
        self.assertNotIn('owner_token', info)

    def test_submit_and_owner_can_read(self):
        url = f"/api/feedback/pages/{self.page['code']}/entries"
        self.assertEqual(self.client.post(url, json={'rating': 2, 'text': 'Servis çok yavaştı', 'author_name': 'Ayşe'}).status_code, 201)
        self.assertEqual(self.client.post(url, json={'rating': 5, 'text': ''}).status_code, 201)

        data = self.entries(self.page['owner_token']).get_json()
        self.assertEqual(len(data['entries']), 2)
        first = next(e for e in data['entries'] if e['rating'] == 2)
        self.assertEqual(first['source'], 'qr')
        self.assertEqual(first['author_name'], 'Ayşe')

    def test_wrong_token_is_rejected(self):
        self.assertEqual(self.entries('yanlis').status_code, 403)
        self.assertEqual(self.entries('').status_code, 403)

    def test_validation(self):
        url = f"/api/feedback/pages/{self.page['code']}/entries"
        self.assertEqual(self.client.post(url, json={'rating': 7}).status_code, 400)
        self.assertEqual(self.client.post(url, json={'rating': 3, 'text': 'x' * 1001}).status_code, 400)
        self.assertEqual(self.client.post('/api/feedback/pages/yok/entries', json={'rating': 3}).status_code, 404)

    def test_honeypot_is_not_stored(self):
        url = f"/api/feedback/pages/{self.page['code']}/entries"
        self.assertEqual(self.client.post(url, json={'rating': 5, 'website': 'spam.example'}).status_code, 201)
        self.assertEqual(self.entries(self.page['owner_token']).get_json()['entries'], [])

    def test_demo_page_has_dated_entries(self):
        page = self.client.post('/api/feedback/demo-page', json={'name': 'Demo Kafe'}).get_json()
        entries = self.client.get(f"/api/feedback/pages/{page['code']}/entries", headers={'X-Owner-Token': page['owner_token']}).get_json()['entries']
        self.assertEqual(len(entries), 8)
        dates = [e['created_at'] for e in entries]
        self.assertEqual(dates, sorted(dates, reverse=True))  # en yeni önce
        self.assertNotEqual(dates[0][:10], dates[-1][:10])  # günlere yayılmış

    def test_qr_reviews_flow_into_analysis_with_source(self):
        r = self.client.post('/api/analyze', json={'name': 'Moda Kahve', 'reviews': [
            {'text': 'Kahve lezzetli', 'rating': 5, 'author_name': 'Can', 'source': 'qr'},
        ]})
        self.assertEqual(r.get_json()['analyzed_reviews'][0]['source'], 'qr')


class ReplyAssistantTests(unittest.TestCase):
    def setUp(self):
        env = mock.patch.dict(os.environ, {}, clear=False)
        env.start()
        os.environ.pop('GEMINI_API_KEY', None)
        self.addCleanup(env.stop)

    def test_negative_review_apologizes_for_the_right_topic(self):
        from app.services.reply_assistant import draft_reply
        res = draft_reply({'text': 'Sipariş çok geç geldi, garson ilgisizdi.', 'rating': 2, 'author_name': 'Ayşe Yılmaz'}, 'Moda Kahve')
        self.assertEqual(res['source'], 'template')
        self.assertTrue(res['reply'].startswith('Merhaba Ayşe,'))
        self.assertIn('Servisle ilgili', res['reply'])
        self.assertIn('Moda Kahve', res['reply'])

    def test_placeholder_names_are_not_used_as_first_name(self):
        from app.services.reply_assistant import draft_reply
        for author in ('QR misafiri', 'Müşteri 3', 'Google kullanıcısı'):
            reply = draft_reply({'text': 'Harika!', 'rating': 5, 'author_name': author}, 'X', 'resmi')['reply']
            self.assertTrue(reply.startswith('Değerli misafirimiz,'), reply)


if __name__ == '__main__':
    unittest.main()
