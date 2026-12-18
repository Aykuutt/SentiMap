from flask import Blueprint, jsonify, redirect, request
from datetime import datetime, timedelta
from app.models.user import Review, Business
from app.services.gemini_service import analyze_with_gemini
from app.services.competitor_analyzer import generate_ranking_report
from app.services.travel_planner import generate_plan
from app.services import ai_client, places_client
from app.services.reply_assistant import draft_reply
from app.services.rate_limit import rate_limited
from app.services.sentiment import analyze_text, aspect_scores, sentiment_terms, tokenize, word_polarity


# API Blueprint tanımı. Tüm API rotaları bu Blueprint altına eklenecektir.
api_bp = Blueprint('api', __name__, url_prefix='/api')

# Sağlık kontrolü ve test rotası
@api_bp.route('/health', methods=['GET'])
def health_check():
    """Platformun çalışıp çalışmadığını test eden sağlık kontrolü API'si."""
    return jsonify({
        'status': 'success',
        'message': 'Mekanly API is healthy and active!',
        'service': 'Flask Backend skeleton'
    }), 200

# Konu bazlı hazır öneriler (Gemini yokken): en zayıf konulardan başlanır
ASPECT_ADVICE = {
    'servis': ('Servis hızını ve ilgiyi iyileştirin',
               'Yorumlarda bekleme süresi ve personel ilgisi şikâyet ediliyor. Yoğun saatlere ek personel planlayın ve siparişlerin masaya ulaşma süresini takip edin.'),
    'lezzet': ('Ürün kalitesini standartlaştırın',
               'Lezzet ve sıcaklık konusunda şikâyetler var. Reçeteleri ve servis sıcaklığını standart hale getirip vardiya başında tadım kontrolü yapın.'),
    'fiyat': ('Fiyat / porsiyon dengesini gözden geçirin',
              'Müşteriler fiyatı porsiyona göre yüksek buluyor. Porsiyonları netleştirin veya uygun fiyatlı bir menü seçeneği ekleyin.'),
    'temizlik': ('Temizlik kontrolünü sıklaştırın',
                 'Masa ve genel hijyen yorumlarda olumsuz geçiyor. Masaların her müşteriden sonra silinmesi için bir kontrol listesi oluşturun.'),
    'ortam': ('Mekan konforunu artırın',
              'Ortamla ilgili şikâyetler var (gürültü, sıkışıklık). Müzik seviyesini ve masa düzenini gözden geçirin.'),
}
ASPECT_PRAISE = {
    'servis': 'Personelin ilgisi takdir ediliyor; bu yaklaşımı yeni çalışanlara da aktarın.',
    'lezzet': 'Lezzet en güçlü yanınız; öne çıkan ürünleri menüde ve sosyal medyada vurgulayın.',
    'fiyat': 'Fiyatlar uygun bulunuyor; bunu tabelada ve dijital menüde öne çıkarın.',
    'temizlik': 'Temizlik övülüyor; bu standardı yoğun saatlerde de koruyun.',
    'ortam': 'Ortam beğeniliyor; mekanın fotoğraflarını Google profilinizde güncel tutun.',
}


def aspect_suggestions(aspects):
    """Konu puanlarından öneriler: puanı 6'nın altındaki konular öncelikli, en iyi konu güçlü yön."""
    rated = [a for a in aspects if a.get('score') is not None]
    if not rated:
        return []
    suggestions = []
    for a in sorted(rated, key=lambda a: a['score']):
        if a['score'] < 6 and a['key'] in ASPECT_ADVICE:
            title, text = ASPECT_ADVICE[a['key']]
            score_tr = f"{a['score']:.1f}".replace('.', ',')
            suggestions.append({
                'type': 'danger' if a['score'] < 4 else 'warning',
                'title': title,
                'text': f"{text} ({a['label']}: {score_tr}/10, {a['negative']} şikâyet)",
            })
    best = max(rated, key=lambda a: (a['score'], a['mentions']))
    if best['score'] >= 7 and best['key'] in ASPECT_PRAISE:
        suggestions.append({'type': 'success', 'title': f"Güçlü yön: {best['label']}", 'text': ASPECT_PRAISE[best['key']]})
    return suggestions[:4]


def generate_ai_suggestions(sentiment_label, score, category="General"):
    """
    Duygu skoru ve etiketine göre yapay zeka aksiyon önerileri oluşturur.
    """
    suggestions = []
    
    if sentiment_label == 'negative':
        suggestions.append({
            'type': 'danger',
            'title': 'Acil Kalite Kontrolü',
            'text': 'Mutfak fırın kalibrasyonunu ve pişirme derecelerini kontrol edin. Hammadde tedarikçinizi denetlemeyi düşünebilirsiniz.'
        })
        suggestions.append({
            'type': 'warning',
            'title': 'Hizmet ve Personel Eğitimi',
            'text': 'Müşteriler servis hızından veya personel tavırlarından şikayetçi. Hizmet standartları eğitimini acilen tekrarlayın.'
        })
        suggestions.append({
            'type': 'info',
            'title': 'Fiyat/Porsiyon Dengelemesi',
            'text': 'Öğrenciler veya bütçe hassasiyeti yüksek müşteriler için doyurucu kampanya menüleri tasarlayın.'
        })
    elif sentiment_label == 'neutral':
        suggestions.append({
            'type': 'warning',
            'title': 'Kapasite Yönetimi ve Düzen',
            'text': 'Yoğun saatlerde bekleme süresini azaltmak için bir rezervasyon ve sıra takip sistemi kurun.'
        })
        suggestions.append({
            'type': 'info',
            'title': 'Wi-Fi ve Dijital Konfor',
            'text': 'Çalışan veya kahve içmeye gelen müşteriler için priz sayısını artırın ve Wi-Fi hızını iyileştirin.'
        })
    else:
        suggestions.append({
            'type': 'success',
            'title': 'Lezzet Standardını Koru',
            'text': 'Sos tariflerinizi ve et pişirme standartlarınızı bozmadan devam edin. Bu lezzeti korumak en büyük reklamınızdır.'
        })
        suggestions.append({
            'type': 'success',
            'title': 'Sosyal Medya Fırsatı',
            'text': 'Müşterilerden gelen harika yorumları ekran görüntüsü alıp sosyal medyanızda paylaşarak reklamınızı yapın.'
        })
        
    return suggestions

def extract_keywords(reviews_text_list):
    """
    Tüm yorumlardan sık geçen anlamlı kelimeleri çıkarır ve
    sentiment sözlüğüne göre etiketler.
    """
    STOP_WORDS = {
        've', 'bir', 'bu', 'da', 'de', 'ile', 'için', 'ama', 'ya', 'en', 'biz', 'ben',
        'o', 'bu', 'şu', 'ne', 'olan', 'benim', 'kadar', 'gibi', 'ise', 'daha',
        'the', 'a', 'an', 'is', 'was', 'are', 'were', 'i', 'we', 'it', 'to', 'of',
        'and', 'in', 'on', 'at', 'for', 'with', 'that', 'this', 'but', 'not', 'so',
        'very', 'just', 'they', 'my', 'me', 'you', 'as', 'our', 'had', 'have',
        'here', 'there', 'be', 'been', 'from', 'by'
    }
    
    polar_counts = {}
    polar_types = {}
    other_counts = {}

    for text in reviews_text_list:
        # Duygu taşıyan ifadeler (köke indirgenmiş, olumsuzluk dahil)
        for term, polarity in sentiment_terms(text):
            polar_counts[term] = polar_counts.get(term, 0) + 1
            polar_types[term] = 'positive' if polarity > 0 else 'negative'
        # Konu kelimeleri (yemek, servis, fiyat...) nötr olarak
        for word in tokenize(text):
            if len(word) < 4 or word in STOP_WORDS or word_polarity(word) or word.startswith(('değil', 'degil')):
                continue
            other_counts[word] = other_counts.get(word, 0) + 1

    # Önce duygu ifadeleri (en fazla 8), ardından sık geçen konu kelimeleri (toplam 10)
    polar = sorted(polar_counts.items(), key=lambda x: -x[1])[:8]
    others = [(w, c) for w, c in sorted(other_counts.items(), key=lambda x: -x[1]) if c > 1][:max(0, 10 - len(polar))]

    keywords = []
    for word, count in polar + others:
        keywords.append({
            'word': word[:1].replace('i', 'İ').upper() + word[1:],
            'count': count,
            'type': polar_types.get(word, 'neutral')
        })
    keywords.sort(key=lambda k: -k['count'])

    return keywords

@api_bp.route('/analyze', methods=['POST'])
@rate_limited('ai')
def analyze_reviews():
    """
    Google Places'tan çekilen gerçek yorumları anlık olarak analiz eden REST API.
    """
    data = request.json or {}
    reviews = data.get('reviews', [])
    business_name = data.get('name', 'İşletme')
    category = data.get('category', 'Restoran')
    competitors_data = data.get('competitors', [])
    
    if not reviews:
        return jsonify({
            'status': 'error',
            'message': 'Analiz edilecek yorum bulunamadı.'
        }), 400
        
    analyzed_reviews = []
    total_score = 0
    positive_count = 0
    negative_count = 0
    neutral_count = 0
    
    try:
        for rev in reviews:
            comment_text = rev.get('text', '') or ''
            author = rev.get('author_name', 'Misafir') or 'Misafir'
            rating = rev.get('rating')  # Elle eklenen yorumlarda puan olmayabilir (None)
                
            time_str = rev.get('relative_time_description', 'Yakın zamanda') or 'Yakın zamanda'
            
            # Kelime bazlı sentiment analizi yapıyoruz
            score, label = analyze_text(comment_text)
            
            # Eğer kullanıcının verdiği rating çok netse analizi kalibre et
            if rating is not None:
                if rating >= 4 and score < 50:
                    score = int((score + rating * 20) / 2)
                    label = 'positive' if score > 55 else 'neutral'
                elif rating <= 2 and score > 50:
                    score = int((score + rating * 20) / 2)
                    label = 'negative' if score < 45 else 'neutral'
                
            total_score += score
            
            if label == 'positive':
                positive_count += 1
            elif label == 'negative':
                negative_count += 1
            else:
                neutral_count += 1
                
            analyzed_reviews.append({
                'author': author,
                'comment': comment_text,
                'rating': rating,
                'time': time_str,
                'sentiment_score': score,
                'sentiment_label': label,
                'source': rev.get('source') or None,
                # Haftalık özet için gerçek tarih (QR: created_at, Google: publish_time)
                'date': rev.get('created_at') or rev.get('publish_time') or None,
            })
            
        avg_score = int(total_score / len(reviews)) if reviews else 50
        
        if avg_score > 60:
            overall_label = 'positive'
        elif avg_score < 40:
            overall_label = 'negative'
        else:
            overall_label = 'neutral'
            
        # Yorumlardan anahtar kelimeleri çıkar
        all_review_texts = [rev.get('text', '') for rev in reviews if rev.get('text')]
        keywords = extract_keywords(all_review_texts)
        aspects = aspect_scores(all_review_texts)
            
        # Rakip verisi yalnızca gerçekten gönderildiyse kullanılır; uydurma rakip üretilmez.
        competitors = [
            {'name': c.get('name'), 'score': int((c.get('rating') or 0) * 20)}
            for c in competitors_data if c.get('name')
        ]

        # Gemini AI ile gelişmiş analiz dene
        ai_result = analyze_with_gemini(analyzed_reviews, business_name, category, competitors_data)
        
        suggestions_source = 'gemini' if ai_result else 'rules'
        if ai_result:
            # Gemini başarılı olduysa sonuçları oradan al
            suggestions = ai_result.get('suggestions', generate_ai_suggestions(overall_label, avg_score, category))
            overall_label = ai_result.get('overall_sentiment_label', overall_label)
            # Opsiyonel: avg_score = ai_result.get('overall_sentiment_score', avg_score)
        else:
            # Aksiyon önerilerini eski usul dinamik oluştur
            suggestions = aspect_suggestions(aspects) or generate_ai_suggestions(overall_label, avg_score, category)
            
    except Exception as e:
        print("Backend Analysis Error:", str(e))
        return jsonify({'status': 'error', 'message': str(e)}), 500
    
    return jsonify({
        'status': 'success',
        'business_name': business_name,
        'category': category,
        'overall_sentiment_score': avg_score,
        'overall_sentiment_label': overall_label,
        'distribution': {
            'positive': positive_count,
            'negative': negative_count,
            'neutral': neutral_count,
            'total': len(reviews)
        },
        'keywords': keywords,
        'aspects': aspects,
        'analyzed_reviews': analyzed_reviews,
        'suggestions': suggestions,
        'suggestions_source': suggestions_source,
        'competitors': competitors
    }), 200

@api_bp.route('/businesses/<int:business_id>/analysis', methods=['GET'])
def get_business_analysis(business_id):
    """
    Belirli bir işletmenin son 30 günlük yorumlarını çekip duygu analizi dönen API.
    Şu an için mock veri dönmektedir.
    """
    # 1. Son 30 günü hesapla
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    
    # 2. İlgili işletmeyi ve son 30 gündeki yorumlarını SQLAlchemy ile çek
    business = Business.query.get(business_id)
    if not business:
        return jsonify({
            'status': 'error',
            'message': 'İşletme bulunamadı.'
        }), 404
        
    recent_reviews = Review.query.filter(
        Review.business_id == business_id,
        Review.created_at >= thirty_days_ago
    ).all()
    
    # Gerçek DB'den çekilen yorum sayısını al (mock analiz için kullanıyoruz)
    total_reviews_count = len(recent_reviews)
    
    # Mock analitik sonuç
    # İleride burada NLP/Makine öğrenmesi entegrasyonu ile gerçek veriler dönülebilir
    mock_response = {
        "business_id": business_id,
        "period": "Last 30 Days",
        "total_reviews": total_reviews_count,
        "sentiment_score": 78,
        "sentiment_label": "Positive",
        "insights": [
            "Müşteriler genel olarak kahve kalitesinden memnun.",
            "Son 2 haftada bekleme süreleriyle ilgili 3 negatif yorum alındı."
        ],
        "action_suggestions": [
            "Kasa sayısını artırarak bekleme süresini azaltın."
        ]
    }
    
    return jsonify(mock_response), 200

@api_bp.route('/analyze-competitors', methods=['POST'])
@rate_limited('ai')
def analyze_competitors_route():
    """
    Rakipleri bulur, yorumlarını çeker, Gemini ile analiz eder ve sıralama yapar.
    """
    data = request.json or {}
    target_place_id = data.get('placeId')
    target_name = data.get('name', 'İşletme')
    target_rating = data.get('rating', 0.0)
    lat = data.get('lat')
    lng = data.get('lng')
    category = data.get('category', 'restaurant')
    
    if not target_place_id or not lat or not lng:
        return jsonify({
            'status': 'error',
            'message': 'Gerekli parametreler (placeId, lat, lng) eksik.'
        }), 400
        
    try:
        report = generate_ranking_report(
            target_place_id, target_name, target_rating, lat, lng, category
        )
        return jsonify(report), 200
    except places_client.PlacesError as e:
        return jsonify({'status': 'error', 'message': str(e)}), e.status
    except Exception as e:
        return jsonify({'status': 'error', 'message': f'Rakip analizi başarısız: {e}'}), 500


@api_bp.route('/travel/plan', methods=['POST'])
@rate_limited('ai')
def travel_plan_route():
    """
    GezginAsistan: tercihlere göre gezi planı üretir veya mevcut planı sohbet mesajıyla düzenler.
    Gövde: { preferences: {...}, message?: str, current_plan?: {...}, history?: [{role, text}] }
    """
    data = request.json or {}
    prefs = data.get('preferences') or {}
    if not prefs.get('city_name'):
        return jsonify({'status': 'error', 'message': 'Şehir seçilmedi.'}), 400
    try:
        plan = generate_plan(
            prefs,
            message=(data.get('message') or '').strip(),
            current_plan=data.get('current_plan'),
            history=data.get('history') or [],
        )
        return jsonify(plan), 200
    except Exception as e:
        return jsonify({'status': 'error', 'message': f'Plan oluşturulamadı: {e}'}), 500


# ----------------------------------------------------------------------------
# Servis durumu ve Google Places (New) uç noktaları
# ----------------------------------------------------------------------------
@api_bp.route('/status', methods=['GET'])
def services_status():
    """Arayüz hangi özelliklerin açık olduğunu buradan öğrenir (anahtarların kendisi asla dönmez)."""
    return jsonify({
        'places': places_client.is_configured(),
        'gemini': ai_client.is_configured(),
        'gemini_model': ai_client.model_name() if ai_client.is_configured() else None,
    }), 200


def _places_error(e):
    return jsonify({'status': 'error', 'message': str(e)}), e.status


def _float_arg(name):
    try:
        return float(request.args.get(name))
    except (TypeError, ValueError):
        return None


@api_bp.route('/places/search', methods=['GET'])
@rate_limited('places')
def places_search():
    query = (request.args.get('q') or '').strip()
    if len(query) < 2:
        return jsonify({'status': 'error', 'message': 'Arama metni çok kısa.'}), 400
    try:
        return jsonify({'places': places_client.search_text(query)}), 200
    except places_client.PlacesError as e:
        return _places_error(e)


@api_bp.route('/places/nearby', methods=['GET'])
@rate_limited('places')
def places_nearby():
    lat, lng = _float_arg('lat'), _float_arg('lng')
    if lat is None or lng is None:
        return jsonify({'status': 'error', 'message': 'lat ve lng gerekli.'}), 400
    try:
        places = places_client.search_nearby(lat, lng, category=request.args.get('category', 'all'))
        return jsonify({'places': places}), 200
    except places_client.PlacesError as e:
        return _places_error(e)


@api_bp.route('/places/photo', methods=['GET'])
@rate_limited('places')
def places_photo():
    """Fotoğrafa yönlendirir; Google anahtarı tarayıcıya hiç gitmez."""
    try:
        width = max(100, min(1600, int(request.args.get('w', 800))))
        return redirect(places_client.photo_url(request.args.get('name', ''), width), code=302)
    except places_client.PlacesError as e:
        return _places_error(e)
    except ValueError:
        return jsonify({'status': 'error', 'message': 'Geçersiz genişlik.'}), 400


@api_bp.route('/places/<place_id>', methods=['GET'])
@rate_limited('places')
def places_details(place_id):
    try:
        return jsonify(places_client.details(place_id)), 200
    except places_client.PlacesError as e:
        return _places_error(e)


@api_bp.route('/reviews/reply', methods=['POST'])
@rate_limited('ai')
def review_reply():
    """Bir müşteri yorumu için yanıt taslağı. Gövde: {review: {text, rating, author_name}, business_name, tone}"""
    data = request.json or {}
    review = data.get('review') or {}
    if not (review.get('text') or '').strip() and review.get('rating') is None:
        return jsonify({'status': 'error', 'message': 'Yanıtlanacak yorum boş.'}), 400
    return jsonify(draft_reply(review, data.get('business_name') or 'İşletmemiz', data.get('tone', 'samimi'))), 200



# QR geri bildirim rotaları (api_bp tanımlandıktan sonra kaydedilir)
from app.routes import feedback  # noqa: E402,F401
