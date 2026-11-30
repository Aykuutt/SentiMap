"""
Google Places API (New) istemcisi — https://places.googleapis.com/v1

Neden backend'de?
  * Anahtar tarayıcıya gönderilmez (.env'de kalır).
  * Her istekte yalnızca gereken alanlar istenir (X-Goog-FieldMask). Google, isteği istenen
    en pahalı alana göre ücretlendirir; bu yüzden liste aramalarında yorum istenmez,
    yorumlar yalnızca tek bir işletmenin ayrıntısı açıldığında çekilir.
  * Eski Places API (maps/api/place/...) yeni projelerde etkinleştirilemiyor; bu istemci yeni API'yi kullanır.
"""
import os

import requests

BASE_URL = 'https://places.googleapis.com/v1'
TIMEOUT = 12

# Liste sonuçları için alanlar (yorum yok)
LIST_FIELDS = ','.join(
    f'places.{f}'
    for f in (
        'id', 'displayName', 'formattedAddress', 'shortFormattedAddress', 'location',
        'rating', 'userRatingCount', 'primaryType', 'types',
    )
)
# Tek işletme ayrıntısı (yorumlar ve fotoğraflar dahil)
DETAIL_FIELDS = ','.join(
    (
        'id', 'displayName', 'formattedAddress', 'shortFormattedAddress', 'location', 'rating',
        'userRatingCount', 'primaryType', 'types', 'reviews', 'photos',
    )
)

# Arayüzdeki kategori -> Places (New) türleri
CATEGORY_TYPES = {
    'all': ['restaurant', 'cafe'],
    'cafe': ['cafe', 'coffee_shop'],
    'restaurant': ['restaurant'],
    'burger': ['hamburger_restaurant'],
    'pizza': ['pizza_restaurant'],
}
CAFE_TYPES = {'cafe', 'coffee_shop', 'bakery', 'tea_house'}


class PlacesError(Exception):
    def __init__(self, message, status=502):
        super().__init__(message)
        self.status = status


def api_key():
    # VITE_ önekli değişkenler frontend'e gömüldüğü için anahtar olarak kullanılmaz
    return os.environ.get('GOOGLE_PLACES_API_KEY') or os.environ.get('GOOGLE_MAPS_API_KEY')


def is_configured():
    return bool(api_key())


def _headers(field_mask):
    key = api_key()
    if not key:
        raise PlacesError('Google Places API anahtarı tanımlı değil (.env: GOOGLE_PLACES_API_KEY).', 503)
    return {'X-Goog-Api-Key': key, 'X-Goog-FieldMask': field_mask, 'Content-Type': 'application/json'}


def _check(response):
    if response.ok:
        return response.json()
    try:
        message = response.json().get('error', {}).get('message') or response.text
    except ValueError:
        message = response.text
    if response.status_code in (401, 403):
        message = f'Google anahtarı reddetti: {message} (Places API (New) etkin mi, anahtar kısıtlamaları doğru mu?)'
    elif response.status_code == 429:
        message = 'Google Places kotası doldu. Google Cloud konsolundaki günlük sınırı kontrol edin.'
    raise PlacesError(message, 502 if response.status_code >= 500 else response.status_code)


def _category(place):
    types = set(place.get('types') or []) | {place.get('primaryType')}
    return 'Kafe' if types & CAFE_TYPES else 'Restoran'


def summarize(place):
    """Places (New) nesnesini arayüzün kullandığı sade yapıya çevirir."""
    loc = place.get('location') or {}
    return {
        'id': place.get('id'),
        'name': (place.get('displayName') or {}).get('text', ''),
        'address': place.get('shortFormattedAddress') or place.get('formattedAddress') or '',
        'full_address': place.get('formattedAddress') or '',
        'lat': loc.get('latitude'),
        'lng': loc.get('longitude'),
        'rating': place.get('rating'),
        'total_ratings': place.get('userRatingCount'),
        'category': _category(place),
    }


def _review(r):
    text = (r.get('text') or r.get('originalText') or {}).get('text', '')
    return {
        'author_name': (r.get('authorAttribution') or {}).get('displayName') or 'Google kullanıcısı',
        'rating': r.get('rating'),
        'text': text,
        'relative_time_description': r.get('relativePublishTimeDescription') or '',
        'publish_time': r.get('publishTime'),
    }


def search_text(query, page_size=10):
    body = {'textQuery': query, 'languageCode': 'tr', 'regionCode': 'TR', 'pageSize': page_size}
    data = _check(requests.post(f'{BASE_URL}/places:searchText', json=body, headers=_headers(LIST_FIELDS), timeout=TIMEOUT))
    return [summarize(p) for p in data.get('places', [])]


def search_nearby(lat, lng, category='all', radius=1200, max_results=20):
    body = {
        'includedTypes': CATEGORY_TYPES.get(category, CATEGORY_TYPES['all']),
        'maxResultCount': max(1, min(20, max_results)),
        'rankPreference': 'POPULARITY',
        'languageCode': 'tr',
        'locationRestriction': {'circle': {'center': {'latitude': lat, 'longitude': lng}, 'radius': float(radius)}},
    }
    data = _check(requests.post(f'{BASE_URL}/places:searchNearby', json=body, headers=_headers(LIST_FIELDS), timeout=TIMEOUT))
    return [summarize(p) for p in data.get('places', [])]


def details(place_id):
    """İşletme ayrıntısı + yorumlar (Google en fazla 5 yorum döndürür) + ilk fotoğraf."""
    if not place_id or '/' in place_id:
        raise PlacesError('Geçersiz işletme kimliği.', 400)
    data = _check(
        requests.get(
            f'{BASE_URL}/places/{place_id}',
            params={'languageCode': 'tr', 'regionCode': 'TR'},
            headers=_headers(DETAIL_FIELDS),
            timeout=TIMEOUT,
        )
    )
    result = summarize(data)
    reviews = [_review(r) for r in data.get('reviews', [])]
    reviews.sort(key=lambda r: r.get('publish_time') or '', reverse=True)
    result['reviews'] = reviews
    photo = (data.get('photos') or [None])[0]
    if photo:
        result['photo'] = {
            'name': photo.get('name'),
            'attributions': [a.get('displayName') for a in photo.get('authorAttributions', []) if a.get('displayName')],
        }
    return result


def photo_url(photo_name, max_width=800):
    """Fotoğrafın geçici, anahtarsız adresini döndürür (tarayıcıya anahtar sızmaz)."""
    if not photo_name or not photo_name.startswith('places/') or '/photos/' not in photo_name:
        raise PlacesError('Geçersiz fotoğraf adı.', 400)
    key = api_key()
    if not key:
        raise PlacesError('Google Places API anahtarı tanımlı değil.', 503)
    data = _check(
        requests.get(
            f'{BASE_URL}/{photo_name}/media',
            params={'maxWidthPx': max_width, 'skipHttpRedirect': 'true', 'key': key},
            timeout=TIMEOUT,
        )
    )
    uri = data.get('photoUri')
    if not uri:
        raise PlacesError('Fotoğraf bulunamadı.', 404)
    return uri
