"""
Ortak Gemini istemcisi (resmi `google-genai` paketi).

Tüm yapay zekâ çağrıları buradan geçer. Model adı .env'deki GEMINI_MODEL ile sabitlenebilir. Boşsa, anahtarın erişebildiği modeller
listelenir ve en yeni "gemini-X-flash" modeli otomatik seçilir. Google modelleri zamanla
emekliye ayırdığı için sabit bir model adına bağlı kalmıyoruz.
"""
import json
import os
import re

FALLBACK_MODEL = 'gemini-flash-lite-latest'
_FLASH = re.compile(r'^(?:models/)?gemini-(\d+(?:\.\d+)?)-flash$')
_LITE = re.compile(r'^(?:models/)?gemini-(\d+(?:\.\d+)?)-flash-lite$')

_client = None
_client_key = None


class AIError(Exception):
    """Gemini çağrısı başarısız oldu (anahtar yok, kota, ağ veya geçersiz yanıt)."""


def is_configured():
    return bool(os.environ.get('GEMINI_API_KEY'))


def _version(name, pattern=_FLASH):
    m = pattern.match(name)
    return tuple(int(x) for x in m.group(1).split('.')) if m else None


def _newest(names, pattern):
    found = {n.split('/')[-1]: _version(n, pattern) for n in names if _version(n, pattern)}
    return sorted(found, key=lambda n: found[n], reverse=True)


def flash_models(names):
    """'gemini-X-flash' modelleri, en yeni sürüm önce (lite / image / preview hariç)."""
    return _newest(names, _FLASH)


def lite_models(names):
    """'gemini-X-flash-lite' modelleri: daha hafif, yoğunlukta genelde hemen yanıt verir."""
    return _newest(names, _LITE)


def pick_latest_flash(names):
    models = flash_models(names)
    return models[0] if models else None


_candidates = None


def candidate_models():
    """Denenecek modeller: .env'deki model ya da en yeni Flash, ardından yedekler (en fazla 4)."""
    global _candidates
    explicit = os.environ.get('GEMINI_MODEL')
    if _candidates is None and is_configured():
        try:
            names = [
                m.name for m in _get_client().models.list()
                if 'generateContent' in (getattr(m, 'supported_actions', None) or ['generateContent'])
            ]
            # En yeni Flash (en iyi kalite) + yoğunluğa karşı en yeni iki Lite
            _candidates = flash_models(names)[:1] + lite_models(names)[:2]
        except Exception as exc:  # liste alınamazsa güvenli varsayılan
            print(f'Gemini model listesi alınamadı: {exc}')
            _candidates = []
    ordered = ([explicit] if explicit else []) + (_candidates or []) + [FALLBACK_MODEL]
    unique = list(dict.fromkeys(ordered))
    return unique[:3]


def model_name():
    return candidate_models()[0]


# Bu hatalarda sıradaki modele geçilir: yoğunluk (503), kota (429), model yok (404)
_RETRYABLE = ('503', '429', '404', 'UNAVAILABLE', 'RESOURCE_EXHAUSTED', 'NOT_FOUND', 'timed out', 'Timeout', 'timeout')


def _with_fallback(call):
    last = None
    for model in candidate_models():
        try:
            return call(model)
        except AIError:
            raise
        except Exception as exc:
            last = exc
            if not any(code in str(exc) for code in _RETRYABLE):
                break
            print(f'Gemini {model} kullanılamadı ({str(exc)[:80]}); sıradaki model deneniyor.')
    raise AIError(str(last))


def _get_client():
    global _client, _client_key
    key = os.environ.get('GEMINI_API_KEY')
    if not key:
        raise AIError('GEMINI_API_KEY tanımlı değil.')
    if _client is None or _client_key != key:
        from google import genai  # paket yalnızca gerektiğinde yüklenir
        from google.genai import types

        # Her çağrı en fazla 25 sn sürer; SDK'nın kendi tekrar denemeleri kapalı
        # (yoğunlukta bekletmek yerine hemen bir sonraki modele geçiyoruz).
        _client = genai.Client(
            api_key=key,
            http_options=types.HttpOptions(timeout=25_000, retry_options=types.HttpRetryOptions(attempts=1)),
        )
        _client_key = key
    return _client


def _strip_fences(text):
    text = (text or '').strip()
    if text.startswith('```'):
        text = text.split('\n', 1)[1] if '\n' in text else ''
        if text.rstrip().endswith('```'):
            text = text.rstrip()[:-3]
    return text.strip()


def generate_text(prompt):
    def call(model):
        response = _get_client().models.generate_content(model=model, contents=prompt)
        return (response.text or '').strip()

    return _with_fallback(call)


def generate_json(prompt):
    """Modelden JSON ister ve sözlük/liste olarak döner."""
    from google.genai import types

    def call(model):
        response = _get_client().models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type='application/json'),
        )
        return json.loads(_strip_fences(response.text))

    try:
        return _with_fallback(call)
    except json.JSONDecodeError as exc:
        raise AIError(f'Geçersiz JSON yanıtı: {exc}') from exc
