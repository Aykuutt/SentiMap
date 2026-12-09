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

        from app.services.rate_limit import feedback_limiter

        feedback_limiter.reset()  # sayaçlar bellekte; testler birbirini etkilemesin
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


class FeedbackRateLimitTests(unittest.TestCase):
    """QR formu hız sınırı: zaman taklit edilir, gerçekten beklenmez."""

    def setUp(self):
        env = mock.patch.dict(os.environ, {'DATABASE_URL': 'sqlite://'})
        env.start()
        self.addCleanup(env.stop)
        from app import create_app
        from app.services import rate_limit

        self.rl = rate_limit
        self.now = 1000.0
        clock = mock.patch.object(rate_limit.feedback_limiter, '_clock', lambda: self.now)
        clock.start()
        self.addCleanup(clock.stop)
        rate_limit.feedback_limiter.reset()
        self.addCleanup(rate_limit.feedback_limiter.reset)

        self.client = create_app().test_client()
        self.page = self.client.post('/api/feedback/pages', json={'name': 'Moda Kahve'}).get_json()
        self.url = f"/api/feedback/pages/{self.page['code']}/entries"

    def send(self, ip='203.0.113.1', url=None, **body):
        return self.client.post(url or self.url, json={'rating': 4, 'text': 'Güzeldi', **body},
                                environ_base={'REMOTE_ADDR': ip})

    def stored_count(self):
        r = self.client.get(self.url, headers={'X-Owner-Token': self.page['owner_token']})
        return len(r.get_json()['entries'])

    def test_fourth_submission_gets_429_with_turkish_message(self):
        for _ in range(3):
            self.assertEqual(self.send().status_code, 201)
        r = self.send()
        self.assertEqual(r.status_code, 429)
        self.assertEqual(r.get_json(), {'status': 'error', 'message': self.rl.RATE_LIMIT_MESSAGE})
        self.assertEqual(self.stored_count(), 3)

    def test_other_ip_is_not_affected(self):
        for _ in range(4):
            self.send(ip='203.0.113.1')
        self.assertEqual(self.send(ip='203.0.113.2').status_code, 201)

    def test_other_page_is_not_affected(self):
        for _ in range(4):
            self.send()
        other = self.client.post('/api/feedback/pages', json={'name': 'Başka Kafe'}).get_json()
        self.assertEqual(self.send(url=f"/api/feedback/pages/{other['code']}/entries").status_code, 201)

    def test_can_submit_again_after_window(self):
        for _ in range(3):
            self.send()
        self.now += self.rl.PER_IP_WINDOW - 1
        self.assertEqual(self.send().status_code, 429)
        self.now += 2
        self.assertEqual(self.send().status_code, 201)

    def test_invalid_and_honeypot_submissions_do_not_count(self):
        for _ in range(5):
            self.assertEqual(self.send(rating=9).status_code, 400)
            self.assertEqual(self.send(website='spam.example').status_code, 201)
        self.assertEqual(self.send().status_code, 201)

    def test_page_limit_across_many_ips(self):
        for i in range(self.rl.PER_PAGE_LIMIT):
            self.assertEqual(self.send(ip=f'198.51.100.{i}').status_code, 201)
        self.assertEqual(self.send(ip='192.0.2.1').status_code, 429)
        self.now += self.rl.PER_PAGE_WINDOW + 1
        self.assertEqual(self.send(ip='192.0.2.1').status_code, 201)

    def test_forwarded_for_identifies_client_behind_proxy(self):
        # Vekil arkasında herkes aynı remote_addr ile gelir; farklı müşteriler birbirini engellememeli
        for _ in range(3):
            self.client.post(self.url, json={'rating': 5}, headers={'X-Forwarded-For': '203.0.113.7, 10.0.0.1'})
        r = self.client.post(self.url, json={'rating': 5}, headers={'X-Forwarded-For': '203.0.113.8, 10.0.0.1'})
        self.assertEqual(r.status_code, 201)

    def test_ip_is_not_stored(self):
        self.send(ip='203.0.113.99')
        from app.models.feedback import Feedback

        self.assertNotIn('ip', [c.name.lower() for c in Feedback.__table__.columns])
        r = self.client.get(self.url, headers={'X-Owner-Token': self.page['owner_token']})
        self.assertNotIn('203.0.113.99', r.get_data(as_text=True))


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
