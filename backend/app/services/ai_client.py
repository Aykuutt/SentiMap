"""
Ortak Gemini istemcisi (resmi `google-genai` paketi).

Tüm yapay zekâ çağrıları buradan geçer. Model adı .env'deki GEMINI_MODEL ile değiştirilebilir;
Google modelleri zamanla emekliye ayırdığı için sabit bir model adına bağlı kalmıyoruz.
Varsayılan, Google'ın her zaman güncel Flash modelini gösteren takma adıdır.
"""
import json
import os

DEFAULT_MODEL = 'gemini-flash-latest'

_client = None
_client_key = None


class AIError(Exception):
    """Gemini çağrısı başarısız oldu (anahtar yok, kota, ağ veya geçersiz yanıt)."""


def is_configured():
    return bool(os.environ.get('GEMINI_API_KEY'))


def model_name():
    return os.environ.get('GEMINI_MODEL') or DEFAULT_MODEL


def _get_client():
    global _client, _client_key
    key = os.environ.get('GEMINI_API_KEY')
    if not key:
        raise AIError('GEMINI_API_KEY tanımlı değil.')
    if _client is None or _client_key != key:
        from google import genai  # paket yalnızca gerektiğinde yüklenir

        _client = genai.Client(api_key=key)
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
    try:
        response = _get_client().models.generate_content(model=model_name(), contents=prompt)
        return (response.text or '').strip()
    except AIError:
        raise
    except Exception as exc:
        raise AIError(str(exc)) from exc


def generate_json(prompt):
    """Modelden JSON ister ve sözlük/liste olarak döner."""
    from google.genai import types

    try:
        response = _get_client().models.generate_content(
            model=model_name(),
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type='application/json'),
        )
        return json.loads(_strip_fences(response.text))
    except AIError:
        raise
    except Exception as exc:
        raise AIError(str(exc)) from exc
