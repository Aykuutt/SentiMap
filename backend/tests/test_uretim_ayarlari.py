"""Üretim ayarları testleri: debug, CORS, istek boyutu sınırı, güvenlik başlıkları."""
import os
import sys
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import (  # noqa: E402
    DEFAULT_ALLOWED_ORIGINS,
    allowed_origins,
    debug_enabled,
    max_request_bytes,
)


class DebugAyariTests(unittest.TestCase):
    def test_env_bosken_debug_kapali(self):
        self.assertFalse(debug_enabled({}))

    def test_eski_flask_env_development_debug_acmaz(self):
        self.assertFalse(debug_enabled({'FLASK_ENV': 'development'}))

    def test_yalnizca_acik_deger_debug_acar(self):
        for value in ('1', 'true', 'True', 'evet', ' on '):
            self.assertTrue(debug_enabled({'FLASK_DEBUG': value}), value)
        for value in ('', '0', 'false', 'hayir', 'production'):
            self.assertFalse(debug_enabled({'FLASK_DEBUG': value}), value)


class AyarYardimcisiTests(unittest.TestCase):
    def test_origins_tanimsizsa_yalnizca_localhost(self):
        self.assertEqual(allowed_origins({}), DEFAULT_ALLOWED_ORIGINS)
        self.assertEqual(allowed_origins({'ALLOWED_ORIGINS': '  '}), DEFAULT_ALLOWED_ORIGINS)
        for origin in allowed_origins({}):
            self.assertTrue('localhost' in origin or '127.0.0.1' in origin)

    def test_origins_virgulle_ayrilmis_liste(self):
        env = {'ALLOWED_ORIGINS': 'https://mekanly.com, https://www.mekanly.com/ ,'}
        self.assertEqual(allowed_origins(env), ['https://mekanly.com', 'https://www.mekanly.com'])

    def test_boyut_siniri_varsayilan_ve_gecersiz_deger(self):
        self.assertEqual(max_request_bytes({}), 2 * 1024 * 1024)
        self.assertEqual(max_request_bytes({'MAX_REQUEST_MB': '1'}), 1024 * 1024)
        self.assertEqual(max_request_bytes({'MAX_REQUEST_MB': 'abc'}), 2 * 1024 * 1024)
        self.assertEqual(max_request_bytes({'MAX_REQUEST_MB': '0'}), 2 * 1024 * 1024)


class UygulamaTests(unittest.TestCase):
    def make_client(self, **env):
        values = {'DATABASE_URL': 'sqlite://', 'ALLOWED_ORIGINS': '', 'MAX_REQUEST_MB': ''}
        values.update(env)
        patcher = mock.patch.dict(os.environ, values)
        patcher.start()
        self.addCleanup(patcher.stop)
        from app import create_app
        from app.services.rate_limit import reset_all

        reset_all()  # hız sınırı sayaçları bellekte; testler birbirini etkilemesin
        return create_app().test_client()

    def test_guvenlik_basliklari_her_yanitta(self):
        client = self.make_client()
        for path in ('/', '/api/olmayan-uc'):
            r = client.get(path)
            self.assertEqual(r.headers.get('X-Content-Type-Options'), 'nosniff', path)
            self.assertEqual(r.headers.get('X-Frame-Options'), 'DENY', path)
            self.assertEqual(r.headers.get('Referrer-Policy'), 'strict-origin-when-cross-origin', path)
            self.assertIn("frame-ancestors 'none'", r.headers.get('Content-Security-Policy', ''), path)

    def test_cors_localhost_izinli_yabanci_adres_degil(self):
        client = self.make_client()
        ok = client.get('/api/olmayan-uc', headers={'Origin': 'http://localhost:5173'})
        self.assertEqual(ok.headers.get('Access-Control-Allow-Origin'), 'http://localhost:5173')
        bad = client.get('/api/olmayan-uc', headers={'Origin': 'https://kotu-site.example'})
        self.assertIsNone(bad.headers.get('Access-Control-Allow-Origin'))

    def test_cors_env_adresi_izinli(self):
        client = self.make_client(ALLOWED_ORIGINS='https://mekanly.com')
        ok = client.get('/api/olmayan-uc', headers={'Origin': 'https://mekanly.com'})
        self.assertEqual(ok.headers.get('Access-Control-Allow-Origin'), 'https://mekanly.com')
        local = client.get('/api/olmayan-uc', headers={'Origin': 'http://localhost:5173'})
        self.assertIsNone(local.headers.get('Access-Control-Allow-Origin'))

    def test_buyuk_istek_413_ve_turkce_mesaj(self):
        client = self.make_client(MAX_REQUEST_MB='1')
        r = client.post('/api/feedback/pages', data='x' * (1024 * 1024 + 1), content_type='application/json')
        self.assertEqual(r.status_code, 413)
        self.assertIn('çok büyük', r.get_json()['error'])

    def test_normal_boyutlu_istek_calisiyor(self):
        client = self.make_client()
        r = client.post('/api/feedback/pages', json={'name': 'Moda Kahve', 'category': 'Kafe'})
        self.assertEqual(r.status_code, 201)


if __name__ == '__main__':
    unittest.main()
