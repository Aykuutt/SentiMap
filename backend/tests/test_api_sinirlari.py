"""Ücretli dış servis kullanan uçların hız sınırı testleri (#27).

Gemini ve Google Places çağrıları taklit edilir (gerçek istek ve ücret yok), zaman da taklit
edilir; testler gerçekten beklemez.
"""
import os
import sys
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# (grup, yöntem, adres, gövde) — her sınırlı uç
AI_ENDPOINTS = [
    ('post', '/api/analyze', {'name': 'Moda Kahve', 'reviews': [{'text': 'Kahve lezzetli', 'rating': 5}]}),
    ('post', '/api/reviews/reply', {'review': {'text': 'Servis yavaştı', 'rating': 2}, 'business_name': 'Moda Kahve'}),
    ('post', '/api/travel/plan', {'preferences': {'city_name': 'İstanbul'}}),
    ('post', '/api/analyze-competitors', {'placeId': 'p1', 'name': 'Moda Kahve', 'lat': 41.0, 'lng': 29.0}),
]
PLACES_ENDPOINTS = [
    ('get', '/api/places/search?q=kahve', None),
    ('get', '/api/places/nearby?lat=41.0&lng=29.0', None),
    ('get', '/api/places/photo?name=places/p1/photos/f1&w=400', None),
    ('get', '/api/places/p1', None),
]
QR_PAGE_ENDPOINTS = [
    ('post', '/api/feedback/pages', {'name': 'Moda Kahve'}),
    ('post', '/api/feedback/demo-page', {'name': 'Demo Kafe'}),
]
GROUPS = {'ai': AI_ENDPOINTS, 'places': PLACES_ENDPOINTS, 'qr_page': QR_PAGE_ENDPOINTS}


class ApiRateLimitTests(unittest.TestCase):
    def setUp(self):
        env = mock.patch.dict(os.environ, {'DATABASE_URL': 'sqlite://'})
        env.start()
        self.addCleanup(env.stop)
        os.environ.pop('GEMINI_API_KEY', None)
        from app import create_app
        from app.services import rate_limit

        self.rl = rate_limit
        self.now = 1000.0
        for patcher in (
            mock.patch.object(rate_limit.endpoint_limiter, '_clock', lambda: self.now),
            # Ücretli servisler taklit: test hiçbir dış isteğe çıkmaz
            mock.patch('app.routes.analyze_with_gemini', return_value=None),
            mock.patch('app.routes.generate_plan', return_value={'plans': []}),
            mock.patch('app.routes.generate_ranking_report', return_value={'ranking': []}),
            mock.patch('app.services.places_client.search_text', return_value=[]),
            mock.patch('app.services.places_client.search_nearby', return_value=[]),
            mock.patch('app.services.places_client.details', return_value={'id': 'p1'}),
            mock.patch('app.services.places_client.photo_url', return_value='https://example.com/foto.jpg'),
        ):
            patcher.start()
            self.addCleanup(patcher.stop)
        rate_limit.reset_all()
        self.addCleanup(rate_limit.reset_all)
        self.client = create_app().test_client()

    def call(self, endpoint, ip='203.0.113.1'):
        method, url, body = endpoint
        kwargs = {'environ_base': {'REMOTE_ADDR': ip}}
        if body is not None:
            kwargs['json'] = body
        return getattr(self.client, method)(url, **kwargs)

    def small_limits(self, limit=3, window=60):
        patcher = mock.patch.dict(self.rl.ENDPOINT_LIMITS, {g: (limit, window) for g in GROUPS})
        patcher.start()
        self.addCleanup(patcher.stop)

    # --- Her grup, her uç: sınır içinde çalışıyor, aşılınca 429 ---

    def test_every_endpoint_works_within_limit_then_returns_429(self):
        self.small_limits(limit=3)
        for group, endpoints in GROUPS.items():
            for endpoint in endpoints:
                with self.subTest(group=group, url=endpoint[1]):
                    for _ in range(3):
                        self.assertNotEqual(self.call(endpoint).status_code, 429)
                    r = self.call(endpoint)
                    self.assertEqual(r.status_code, 429)
                    self.assertEqual(r.get_json(), {'status': 'error', 'message': self.rl.ENDPOINT_LIMIT_MESSAGES[group]})
                    self.assertGreater(int(r.headers['Retry-After']), 0)

    def test_messages_are_turkish_and_polite(self):
        for group in GROUPS:
            message = self.rl.ENDPOINT_LIMIT_MESSAGES[group]
            self.assertIn('Lütfen', message, group)
            self.assertIn('tekrar deneyin', message, group)

    def test_blocked_request_does_not_reach_paid_service(self):
        self.small_limits(limit=2)
        endpoint = ('post', '/api/travel/plan', {'preferences': {'city_name': 'İzmir'}})
        with mock.patch('app.routes.generate_plan', return_value={'plans': []}) as plan:
            for _ in range(5):
                self.call(endpoint)
        self.assertEqual(plan.call_count, 2)

    def test_qr_page_limit_does_not_create_pages(self):
        self.small_limits(limit=2)
        from app.models.feedback import FeedbackPage

        for _ in range(4):
            self.call(QR_PAGE_ENDPOINTS[0])
        with self.client.application.app_context():
            self.assertEqual(FeedbackPage.query.count(), 2)

    # --- Sayaçlar birbirinden bağımsız ---

    def test_other_ip_is_not_affected(self):
        self.small_limits(limit=2)
        endpoint = AI_ENDPOINTS[1]
        for _ in range(3):
            self.call(endpoint, ip='203.0.113.1')
        self.assertEqual(self.call(endpoint, ip='203.0.113.1').status_code, 429)
        self.assertEqual(self.call(endpoint, ip='203.0.113.2').status_code, 200)

    def test_each_endpoint_has_its_own_counter(self):
        self.small_limits(limit=2)
        for _ in range(3):
            self.call(AI_ENDPOINTS[1])  # yanıt asistanı doldu
        self.assertEqual(self.call(AI_ENDPOINTS[1]).status_code, 429)
        self.assertEqual(self.call(AI_ENDPOINTS[2]).status_code, 200)  # gezi planı etkilenmez
        self.assertEqual(self.call(PLACES_ENDPOINTS[0]).status_code, 200)  # harita etkilenmez

    def test_allowed_again_after_window(self):
        self.small_limits(limit=2, window=60)
        endpoint = PLACES_ENDPOINTS[0]
        self.call(endpoint)
        self.now += 30
        self.call(endpoint)
        self.assertEqual(self.call(endpoint).status_code, 429)
        self.now += 31  # ilk istek pencereden çıktı
        self.assertEqual(self.call(endpoint).status_code, 200)

    def test_forwarded_for_identifies_client_behind_proxy(self):
        self.small_limits(limit=1)
        endpoint = PLACES_ENDPOINTS[0]
        r1 = self.client.get(endpoint[1], headers={'X-Forwarded-For': '203.0.113.7, 10.0.0.1'})
        r2 = self.client.get(endpoint[1], headers={'X-Forwarded-For': '203.0.113.8, 10.0.0.1'})
        self.assertEqual((r1.status_code, r2.status_code), (200, 200))

    # --- Gerçek sınırlarla normal kullanımda 429 yok ---

    def test_normal_usage_never_hits_real_limits(self):
        # Mekan keşfi: birkaç arama, yakındakiler, ~20 fotoğraflık liste, birkaç detay
        for _ in range(5):
            self.assertEqual(self.call(PLACES_ENDPOINTS[0]).status_code, 200)
            self.assertEqual(self.call(PLACES_ENDPOINTS[1]).status_code, 200)
        for _ in range(3 * 20):
            self.assertEqual(self.call(PLACES_ENDPOINTS[2]).status_code, 302)
        for _ in range(10):
            self.assertEqual(self.call(PLACES_ENDPOINTS[3]).status_code, 200)
        # İşletme paneli: yorum ekledikçe yeniden analiz, bir yorum listesinin yanıt taslakları
        for _ in range(15):
            self.assertEqual(self.call(AI_ENDPOINTS[0]).status_code, 200)
            self.assertEqual(self.call(AI_ENDPOINTS[1]).status_code, 200)
        # Gezi planı + sohbetle birkaç düzenleme, rakip analizi
        for _ in range(8):
            self.assertEqual(self.call(AI_ENDPOINTS[2]).status_code, 200)
        for _ in range(3):
            self.assertEqual(self.call(AI_ENDPOINTS[3]).status_code, 200)
        # Kurulum sihirbazı + demo birkaç kez
        for endpoint in QR_PAGE_ENDPOINTS:
            for _ in range(3):
                self.assertEqual(self.call(endpoint).status_code, 201)

    def test_free_endpoints_are_not_limited(self):
        self.small_limits(limit=1)
        for _ in range(5):
            self.assertEqual(self.client.get('/api/health').status_code, 200)
            self.assertEqual(self.client.get('/api/status').status_code, 200)

    # --- Sınırlar tek yerde ---

    def test_limits_defined_in_one_place(self):
        self.assertEqual(set(self.rl.ENDPOINT_LIMITS), set(GROUPS))
        self.assertEqual(set(self.rl.ENDPOINT_LIMIT_MESSAGES), set(GROUPS))
        ai, places = self.rl.ENDPOINT_LIMITS['ai'], self.rl.ENDPOINT_LIMITS['places']
        self.assertLess(ai[0] / ai[1], places[0] / places[1])  # yapay zekâ haritadan sıkı

    def test_unknown_group_is_rejected(self):
        with self.assertRaises(ValueError):
            self.rl.rate_limited('olmayan-grup')


if __name__ == '__main__':
    unittest.main()
