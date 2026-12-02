"""
Bölgesel rakip analizi: yakındaki benzer işletmeleri bulur, yorumlarını inceler ve sıralar.

Google Places (New) ile rakipler ve yorumlar çekilir. Övülen / şikâyet edilen yönler
Gemini varsa Gemini ile, yoksa yorumlardaki gerçek duygu ifadelerinden (yerel analiz) çıkarılır.
"""
import json
from collections import Counter

from app.services import ai_client, places_client
from app.services.sentiment import sentiment_terms

MAX_COMPETITORS = 5


def _local_pros_cons(reviews):
    """Gemini yokken: yorumlarda en sık geçen olumlu / olumsuz ifadeler."""
    pos, neg = Counter(), Counter()
    for r in reviews:
        for term, polarity in sentiment_terms(r.get('text', '')):
            (pos if polarity > 0 else neg)[term] += 1
    fmt = lambda c: [f'{t[:1].upper()}{t[1:]} ({n} yorumda)' for t, n in c.most_common(2)]
    return {'pros': fmt(pos), 'cons': fmt(neg)}


def extract_pros_cons(business_name, reviews):
    if not reviews:
        return {'pros': [], 'cons': []}
    if not ai_client.is_configured():
        return _local_pros_cons(reviews)

    texts = '\n'.join(f"- {r.get('text', '')}" for r in reviews if r.get('text'))
    prompt = f"""Sen bir restoran danışmanısın. "{business_name}" için yazılmış müşteri yorumlarını oku.
En çok övülen en fazla 2 yönü ve en çok şikâyet edilen en fazla 2 yönü kısa ifadelerle çıkar.
Yorumlarda olmayan bir şey uydurma; şikâyet yoksa boş liste döndür.
SADECE şu JSON'u döndür: {{"pros": ["..."], "cons": ["..."]}}

Yorumlar:
{texts}"""
    try:
        result = ai_client.generate_json(prompt)
        return {'pros': list(result.get('pros', []))[:2], 'cons': list(result.get('cons', []))[:2]}
    except ai_client.AIError as exc:
        print(f'Gemini rakip analizi hatası ({business_name}): {exc}')
        return _local_pros_cons(reviews)


def regional_summary(target_name, businesses):
    target = next((b for b in businesses if b.get('is_target')), None)
    others = [b for b in businesses if not b.get('is_target') and b.get('rating') is not None]
    if not target or not others:
        return None

    if ai_client.is_configured():
        prompt = f"""Sen bir stratejik iş danışmanısın. Aşağıda "{target_name}" adlı işletme ve bölgesindeki rakipleri,
Google puanları ve yorumlardan çıkarılmış güçlü / zayıf yönleriyle verilmiştir.
Tek paragrafta, en fazla 5 cümleyle şunları yaz: işletmenin bölgedeki konumu, en güçlü yanı ve acil düzeltmesi gereken nokta,
rakiplerin ortak eğilimi ve öne geçmek için odaklanılacak somut strateji. Verilerde olmayan bilgi ekleme.

Veriler:
{json.dumps(businesses, ensure_ascii=False)}"""
        try:
            return ai_client.generate_text(prompt)
        except ai_client.AIError as exc:
            print(f'Gemini bölge özeti hatası: {exc}')

    avg = sum(b['rating'] for b in others) / len(others)
    rating = target.get('rating') or 0
    position = 'üzerinde' if rating >= avg else 'altında'
    text = f"{target_name} ({rating:.1f}) bölgedeki {len(others)} rakibin ortalamasının ({avg:.1f}) {position}."
    if target.get('pros'):
        text += f" Yorumlarda öne çıkan güçlü yön: {target['pros'][0]}."
    if target.get('cons'):
        text += f" En sık şikâyet: {target['cons'][0]}."
    return text


def generate_ranking_report(target_place_id, target_name, target_rating, lat, lng, category):
    """
    Dönen yapı: {status, ranking: [{id, name, rating, total_ratings, pros, cons, is_target, rank}], regional_summary, source}
    Places anahtarı yoksa places_client.PlacesError (503) fırlatır.
    """
    places_category = 'cafe' if category == 'Kafe' else 'restaurant'
    nearby = places_client.search_nearby(lat, lng, category=places_category, radius=1500, max_results=MAX_COMPETITORS + 1)
    competitors = [p for p in nearby if p['id'] != target_place_id][:MAX_COMPETITORS]

    businesses = []
    for place_id, name, rating, total, is_target in [(target_place_id, target_name, target_rating, None, True)] + [
        (c['id'], c['name'], c['rating'], c['total_ratings'], False) for c in competitors
    ]:
        try:
            detail = places_client.details(place_id)
            reviews = detail.get('reviews', [])
            # Hedef işletmenin güncel puanı ve değerlendirme sayısı ayrıntıdan alınır
            if is_target:
                rating = detail.get('rating', rating)
                total = detail.get('total_ratings', total)
        except places_client.PlacesError as exc:
            print(f'Yorumlar alınamadı ({name}): {exc}')
            reviews = []
        analysis = extract_pros_cons(name, reviews)
        businesses.append({
            'id': place_id,
            'name': name,
            'rating': rating,
            'total_ratings': total,
            'pros': analysis['pros'],
            'cons': analysis['cons'],
            'is_target': is_target,
        })

    # Puan yüksek olan önde; eşitlikte daha çok değerlendirmesi olan (daha güvenilir puan) önde
    businesses.sort(key=lambda b: (b['rating'] is None, -(b['rating'] or 0), -(b['total_ratings'] or 0)))
    for i, b in enumerate(businesses, start=1):
        b['rank'] = i

    return {
        'status': 'success',
        'category': category,
        'ranking': businesses,
        'regional_summary': regional_summary(target_name, businesses),
        'source': 'gemini' if ai_client.is_configured() else 'local',
    }
