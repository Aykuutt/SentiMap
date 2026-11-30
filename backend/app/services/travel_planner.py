"""
GezginAsistan gezi planlayıcısı (gezgin-asistan projesinin Express sunucusundan taşındı).

Gemini anahtarı varsa tercihlere göre 3 alternatif rota üretir ve sohbetle düzenler.
Anahtar yoksa ya da Gemini başarısız olursa açıkça "örnek" olarak işaretlenmiş
genel bir plan döner (gerçek mekan bilgisi gibi sunulmaz).
"""
import json
import os

import google.generativeai as genai

MODEL_NAME = 'gemini-2.5-flash'

_model = None


def _get_model():
    """Gemini modelini ilk kullanımda oluşturur (anahtar yoksa None)."""
    global _model
    api_key = os.environ.get('GEMINI_API_KEY')
    if not api_key:
        return None
    if _model is None:
        genai.configure(api_key=api_key)
        _model = genai.GenerativeModel(
            MODEL_NAME,
            generation_config=genai.GenerationConfig(response_mime_type='application/json'),
        )
    return _model


def _join(value):
    if isinstance(value, (list, tuple)):
        return ', '.join(str(v) for v in value if v)
    return str(value or '')


def build_prompt(prefs, message='', current_plan=None, history=None):
    city = prefs.get('city_name') or 'İstanbul'
    days = prefs.get('days_count') or 1
    lines = [
        "Sen Türkiye'nin akıllı seyahat rehberi 'GezginAsistan'sın.",
        f"Kullanıcı için {city} şehrinde {days} günlük, lojistik olarak sıralı bir gezi planı hazırla.",
        'Yalnızca gerçekten var olan mekanları öner ve koordinatları doğru ver. Emin olmadığın bilgiyi uydurma.',
        '',
        'Kullanıcı tercihleri:',
        f"- Şehir: {city}",
        f"- Gün sayısı: {days}",
        f"- Öğrenci: {'Evet (öğrenci indirimleri, Müzekart ve ekonomik seçenekler öncelikli)' if prefs.get('is_student') else 'Hayır'}",
        f"- Bütçe: {prefs.get('budget', '')}",
        f"- Ulaşım: {_join(prefs.get('transit_modes'))}",
        f"- Yemek tercihi: {_join(prefs.get('food_categories'))}",
        f"- İlgi alanları: {_join(prefs.get('interests'))}",
        f"- Tempo: {prefs.get('tempo', '')}",
        f"- Kiminle: {prefs.get('companion', '')}",
    ]
    if prefs.get('accommodation'):
        lines.append(f"- Konaklama bölgesi: {prefs['accommodation']}")
    if history:
        lines += ['', 'Önceki konuşma:'] + [f"- {h.get('role')}: {h.get('text')}" for h in history[-8:]]
    if current_plan:
        lines += ['', 'Mevcut plan (kullanıcının isteğine göre bunu düzenle):', json.dumps(current_plan, ensure_ascii=False)[:6000]]
    if message:
        lines += ['', f'Kullanıcının isteği: {message}']
    lines += [
        '',
        'Yanıtı SADECE şu yapıda geçerli bir JSON olarak döndür:',
        '{"city_name": "...", "summary_text": "...", "assistant_chat_response": "kullanıcıya kısa, samimi yanıt",',
        ' "share_message": "WhatsApp ile paylaşılabilir kısa özet",',
        ' "route_options": [{"option_id": 1, "option_name": "...", "summary_text": "...", "itinerary": [',
        '   {"step": 1, "name": "Mekan adı", "category": "Tarih | Kültür | Gastronomi | Doğa | Sanat | Alışveriş | Gece Hayatı",',
        '    "description": "...", "duration": "1,5 saat", "cost": "Ücretsiz / 100 TL", "best_time": "10:00 - 11:30",',
        '    "latitude": 41.0, "longitude": 28.9, "transit_lines": ["T1 Tramvay"], "transportation_to_next": "Yürüyerek 10 dk",',
        '    "alternative_restaurants": ["..."]}]}]}',
        'Tam olarak 3 rota seçeneği üret: 1) Klasik ve ikonik, 2) Kültür ve lezzet, 3) Sakin ve alternatif.',
    ]
    return '\n'.join(lines)


def _num(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def normalize_plan(raw, city):
    """Model çıktısını arayüzün beklediği yapıya indirger; bozuk koordinatları ayıklar."""
    options = []
    for i, opt in enumerate(raw.get('route_options') or [], start=1):
        stops = []
        for j, s in enumerate(opt.get('itinerary') or [], start=1):
            if not isinstance(s, dict) or not s.get('name'):
                continue
            lat, lng = _num(s.get('latitude')), _num(s.get('longitude'))
            valid = lat is not None and lng is not None and 35 <= lat <= 43 and 25 <= lng <= 46
            lines = s.get('transit_lines') or []
            stops.append({
                'step': len(stops) + 1,
                'name': str(s['name']),
                'category': s.get('category') or '',
                'description': s.get('description') or '',
                'duration': s.get('duration') or '',
                'cost': str(s.get('cost') or ''),
                'best_time': s.get('best_time') or '',
                'latitude': lat if valid else None,
                'longitude': lng if valid else None,
                'transit_lines': lines if isinstance(lines, list) else [str(lines)],
                'transportation_to_next': s.get('transportation_to_next') or '',
                'alternative_restaurants': [str(r) for r in (s.get('alternative_restaurants') or [])],
            })
        if stops:
            options.append({
                'option_id': opt.get('option_id') or i,
                'option_name': opt.get('option_name') or f'Rota {i}',
                'summary_text': opt.get('summary_text') or '',
                'itinerary': stops,
            })
    return {
        'city_name': raw.get('city_name') or city,
        'summary_text': raw.get('summary_text') or '',
        'assistant_message': raw.get('assistant_chat_response') or '',
        'share_message': raw.get('share_message') or raw.get('whatsapp_message') or '',
        'route_options': options,
    }


def sample_plan(city, lat, lng):
    """Gemini yokken gösterilen genel örnek plan. Mekanlar temsilidir, gerçek değildir."""
    lat = lat if lat is not None else 41.0082
    lng = lng if lng is not None else 28.9784

    def stop(step, name, category, description, duration, cost, best_time, dlat, dlng, transit, nxt):
        return {
            'step': step, 'name': name, 'category': category, 'description': description,
            'duration': duration, 'cost': cost, 'best_time': best_time,
            'latitude': round(lat + dlat, 5), 'longitude': round(lng + dlng, 5),
            'transit_lines': transit, 'transportation_to_next': nxt, 'alternative_restaurants': [],
        }

    return {
        'city_name': city,
        'summary_text': f'{city} için örnek bir gezi akışı. Gerçek mekanlarla kişisel plan için Gemini API anahtarı gerekir.',
        'assistant_message': '',
        'share_message': f'{city} gezi planım (GezginAsistan)',
        'route_options': [
            {
                'option_id': 1, 'option_name': 'Klasik ve ikonik',
                'summary_text': 'Şehrin simge noktalarıyla dengeli bir gün.',
                'itinerary': [
                    stop(1, 'Tarihi şehir merkezi', 'Tarih', 'Güne şehrin tarihi merkezinde başlayın; müzeler için Müzekart geçerli olabilir.', '2 saat', 'Ücretsiz – 100 TL', '09:30 – 11:30', 0, 0, ['Toplu taşıma'], 'Yürüyerek ~10 dk'),
                    stop(2, 'Yerel çarşı', 'Alışveriş', 'El sanatları, yerel ürünler ve kahve molası.', '1,5 saat', 'Ücretsiz', '11:45 – 13:15', 0.005, 0.006, ['Yaya'], 'Otobüsle ~10 dk'),
                    stop(3, 'Manzara noktası', 'Doğa', 'Gün batımında yürüyüş ve dinlenme.', '2 saat', 'Ücretsiz', '17:30 – 19:30', 0.012, -0.008, ['Otobüs'], ''),
                ],
            },
            {
                'option_id': 2, 'option_name': 'Kültür ve lezzet',
                'summary_text': 'Yöresel tatlar ve müzelerle dolu bir gün.',
                'itinerary': [
                    stop(1, 'Yöresel kahvaltı', 'Gastronomi', 'Yerel ürünlerle uzun bir kahvaltı.', '1,5 saat', '150 – 250 TL', '09:00 – 10:30', -0.004, 0.003, ['Tramvay'], 'Yürüyerek ~12 dk'),
                    stop(2, 'Şehir müzesi', 'Kültür', 'Şehrin hikâyesini anlatan bir müze; öğrenci indirimi sorulabilir.', '2 saat', '≈ 80 TL', '11:00 – 13:00', 0.003, 0.009, ['Metro'], ''),
                ],
            },
            {
                'option_id': 3, 'option_name': 'Sakin ve alternatif',
                'summary_text': 'Kalabalıktan uzak parklar ve ara sokaklar.',
                'itinerary': [
                    stop(1, 'Şehir parkı veya korusu', 'Doğa', 'Ağaçlık yürüyüş yolları ve çay bahçesi.', '2 saat', 'Ücretsiz', '10:00 – 12:00', 0.015, 0.018, ['Dolmuş'], ''),
                ],
            },
        ],
    }


def generate_plan(prefs, message='', current_plan=None, history=None):
    """
    Dönen sözlük: plan alanları + 'source' ('gemini' | 'sample') + 'assistant_message'.
    current_plan verilip Gemini yoksa plan değiştirilmez, kullanıcıya nedenini söyleyen mesaj döner.
    """
    city = prefs.get('city_name') or 'İstanbul'
    model = _get_model()
    if model:
        try:
            response = model.generate_content(build_prompt(prefs, message, current_plan, history))
            plan = normalize_plan(json.loads(response.text), city)
            if plan['route_options']:
                plan['source'] = 'gemini'
                return plan
        except Exception as exc:  # Ağ, kota veya JSON hatası: örnek plana düş
            print(f'GezginAsistan Gemini hatası: {exc}')

    if current_plan:
        plan = dict(current_plan)
        plan['source'] = current_plan.get('source', 'sample')
        plan['assistant_message'] = (
            'Planı sohbetle düzenleyebilmem için Gemini API anahtarı gerekiyor. '
            'Bu arada durak ekleyip çıkararak planı kendiniz değiştirebilirsiniz.'
        )
        return plan

    plan = sample_plan(city, _num(prefs.get('city_lat')), _num(prefs.get('city_lng')))
    plan['source'] = 'sample'
    plan['assistant_message'] = (
        f'{city} için örnek bir plan hazırladım. Mekanlar temsilidir; gerçek mekanlarla '
        'kişisel rota için .env dosyasına GEMINI_API_KEY eklenmesi gerekir.'
    )
    return plan
