"""
QR geri bildirim formu için hız sınırı (spam koruması).

Sayaçlar yalnızca bellekte, kayan pencereyle tutulur; IP adresi veritabanına ya da
loga yazılmaz. Bilinen sınırlama: sunucu yeniden başlarsa sayaçlar sıfırlanır,
birden çok sunucu süreci (ör. gunicorn --workers 2) varsa her biri ayrı sayar.
"""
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
