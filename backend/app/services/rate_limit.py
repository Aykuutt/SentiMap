"""
Hız sınırları: QR geri bildirim formu (spam koruması) ve ücretli dış servis kullanan
API uçları (Gemini, Google Places, QR sayfası oluşturma; bkz. ENDPOINT_LIMITS).

Sayaçlar yalnızca bellekte, kayan pencereyle tutulur; IP adresi veritabanına ya da
loga yazılmaz. Bilinen sınırlama: sunucu yeniden başlarsa sayaçlar sıfırlanır,
birden çok sunucu süreci (ör. gunicorn --workers 2) varsa her biri ayrı sayar.
"""
import functools
import threading
import time
from collections import defaultdict, deque

# Aynı IP'den aynı QR sayfasına: 10 dakikada en fazla 3 yorum
PER_IP_LIMIT = 3
PER_IP_WINDOW = 10 * 60  # saniye

# Bir QR sayfasına (tüm ziyaretçiler): 1 saatte en fazla 60 yorum
PER_PAGE_LIMIT = 60
PER_PAGE_WINDOW = 60 * 60  # saniye

RATE_LIMIT_MESSAGE = 'Çok kısa sürede çok fazla yorum gönderildi. Lütfen birkaç dakika sonra tekrar deneyin.'

# Belleğin şişmemesi için bu kadar istekte bir boşalmış anahtarlar silinir
_CLEANUP_EVERY = 500


class SlidingWindowLimiter:
    """Anahtar başına gönderim zamanlarını tutan, iş parçacığı güvenli kayan pencere sayacı."""

    def __init__(self, clock=time.monotonic):
        self._clock = clock
        self._lock = threading.Lock()
        self._ip_hits = defaultdict(deque)    # (sayfa, ip) -> zaman damgaları
        self._page_hits = defaultdict(deque)  # sayfa -> zaman damgaları
        self._calls = 0

    @staticmethod
    def _trim(hits, now, window):
        while hits and hits[0] <= now - window:
            hits.popleft()

    def hit(self, page_key, client_key):
        """Gönderime izin varsa sayar ve True döner; sınır aşıldıysa hiçbir şey saymadan False döner."""
        now = self._clock()
        with self._lock:
            self._calls += 1
            if self._calls % _CLEANUP_EVERY == 0:
                self._cleanup(now)

            ip_hits = self._ip_hits[(page_key, client_key)]
            page_hits = self._page_hits[page_key]
            self._trim(ip_hits, now, PER_IP_WINDOW)
            self._trim(page_hits, now, PER_PAGE_WINDOW)
            if len(ip_hits) >= PER_IP_LIMIT or len(page_hits) >= PER_PAGE_LIMIT:
                return False
            ip_hits.append(now)
            page_hits.append(now)
            return True

    def _cleanup(self, now):
        for store, window in ((self._ip_hits, PER_IP_WINDOW), (self._page_hits, PER_PAGE_WINDOW)):
            for key in list(store):
                self._trim(store[key], now, window)
                if not store[key]:
                    del store[key]

    def reset(self):
        with self._lock:
            self._ip_hits.clear()
            self._page_hits.clear()
            self._calls = 0


feedback_limiter = SlidingWindowLimiter()


# ----------------------------------------------------------------------------
# Ücretli dış servis kullanan API uçları için hız sınırı (Gemini, Google Places, QR sayfası)
# ----------------------------------------------------------------------------
# Tüm sınırlar burada: grup -> (IP başına izin verilen istek, pencere saniyesi).
# Sayaç her uç için ayrı tutulur: ör. yanıt asistanını çok kullanan biri gezi planını engellemez.
# Değerler, bir kişinin normal kullanımda hiçbir zaman ulaşamayacağı ama otomatik
# art arda çağrıyı (fatura riski) durduracak kadar yüksek seçildi.
ENDPOINT_LIMITS = {
    # Yapay zekâ (Gemini): analiz, yanıt asistanı, gezi planı, rakip analizi — en sıkı grup
    'ai': (30, 10 * 60),
    # Google Haritalar (Places): arama, yakındakiler, detay, fotoğraf — bir mekan listesi
    # tek seferde 20'ye yakın fotoğraf isteği yapabildiği için daha gevşek
    'places': (300, 10 * 60),
    # QR geri bildirim sayfası oluşturma (gerçek + demo): kurulumda birkaç kez yeterli
    'qr_page': (20, 60 * 60),
}

ENDPOINT_LIMIT_MESSAGES = {
    'ai': 'Yapay zekâ özelliğini kısa sürede çok fazla kullandınız. Lütfen birkaç dakika sonra tekrar deneyin.',
    'places': 'Harita aramasını kısa sürede çok fazla kullandınız. Lütfen birkaç dakika sonra tekrar deneyin.',
    'qr_page': 'Kısa sürede çok fazla QR sayfası oluşturdunuz. Lütfen bir süre sonra tekrar deneyin.',
}


class EndpointLimiter:
    """(grup, uç, istemci) başına kayan pencere sayacı; sınırlar her çağrıda ENDPOINT_LIMITS'ten okunur."""

    def __init__(self, clock=time.monotonic):
        self._clock = clock
        self._lock = threading.Lock()
        self._hits = defaultdict(deque)  # (grup, uç, ip) -> zaman damgaları
        self._calls = 0

    def hit(self, group, endpoint, client_key):
        """İzin varsa sayar ve (True, 0) döner; sınır aşıldıysa saymadan (False, kaç saniye sonra) döner."""
        limit, window = ENDPOINT_LIMITS[group]
        now = self._clock()
        with self._lock:
            self._calls += 1
            if self._calls % _CLEANUP_EVERY == 0:
                self._cleanup(now)
            hits = self._hits[(group, endpoint, client_key)]
            SlidingWindowLimiter._trim(hits, now, window)
            if len(hits) >= limit:
                return False, max(1, int(hits[0] + window - now) + 1)
            hits.append(now)
            return True, 0

    def _cleanup(self, now):
        for key in list(self._hits):
            SlidingWindowLimiter._trim(self._hits[key], now, ENDPOINT_LIMITS[key[0]][1])
            if not self._hits[key]:
                del self._hits[key]

    def reset(self):
        with self._lock:
            self._hits.clear()
            self._calls = 0


endpoint_limiter = EndpointLimiter()


def reset_all():
    """Tüm sayaçları sıfırlar (testler için)."""
    feedback_limiter.reset()
    endpoint_limiter.reset()


def client_ip():
    """İstemci IP'si. Yalnızca bellekteki sayaçta anahtar olarak kullanılır, hiçbir yere kaydedilmez."""
    from flask import request

    # Cloud Run gibi bir vekil sunucunun arkasında remote_addr vekilin adresidir; gerçek istemci
    # X-Forwarded-For'un ilk değeridir. Bu başlık taklit edilebilir; o durumda en azından
    # sınır her sahte adres için ayrı işler, bu yüzden sınırlar yalnızca ilk savunma hattıdır.
    forwarded = request.headers.get('X-Forwarded-For', '')
    return forwarded.split(',')[0].strip() or request.remote_addr or 'bilinmiyor'


def rate_limited(group):
    """Flask uç dekoratörü: sınır aşılınca 429, Türkçe mesaj ve Retry-After başlığı döner.

    @api_bp.route(...) satırının ALTINA yazılmalı ki sınır, işlem başlamadan kontrol edilsin.
    """
    if group not in ENDPOINT_LIMITS:
        raise ValueError(f'Bilinmeyen hız sınırı grubu: {group}')

    def decorator(view):
        @functools.wraps(view)
        def wrapper(*args, **kwargs):
            from flask import jsonify

            allowed, retry_after = endpoint_limiter.hit(group, view.__name__, client_ip())
            if not allowed:
                response = jsonify({'status': 'error', 'message': ENDPOINT_LIMIT_MESSAGES[group]})
                response.status_code = 429
                response.headers['Retry-After'] = str(retry_after)
                return response
            return view(*args, **kwargs)

        return wrapper

    return decorator
