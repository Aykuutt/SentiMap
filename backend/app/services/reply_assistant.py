"""
Yorum yanıt asistanı: işletmenin bir müşteri yorumuna yazabileceği yanıt taslağını hazırlar.

Gemini varsa yoruma özel yanıt yazdırılır; yoksa yorumun puanı, duygusu ve şikâyet edilen
konusuna göre şablon tabanlı bir taslak oluşturulur. Yanıt hiçbir yere otomatik gönderilmez;
işletme düzenleyip kendisi paylaşır.
"""
from app.services import ai_client
from app.services.sentiment import analyze_text, aspect_scores

TONES = {
    'samimi': 'sıcak, samimi ve içten; "siz" hitabını koru ama resmi olma',
    'resmi': 'kibar, profesyonel ve resmi',
}

ASPECT_APOLOGY = {
    'servis': 'servisle ilgili yaşadığınız aksaklık',
    'lezzet': 'ürünlerimizle ilgili yaşadığınız memnuniyetsizlik',
    'fiyat': 'fiyat ve porsiyon konusundaki deneyiminiz',
    'temizlik': 'temizlik konusundaki eksiklik',
    'ortam': 'mekan ortamıyla ilgili yaşadığınız rahatsızlık',
}
ASPECT_FIX = {
    'servis': 'Ekibimizle hemen konuştuk; yoğun saatlerde servis hızımızı artırmak için çalışıyoruz.',
    'lezzet': 'Mutfak ekibimizle reçete ve kalite kontrolümüzü yeniden gözden geçiriyoruz.',
    'fiyat': 'Porsiyon ve fiyat dengemizi değerlendirmeye aldık.',
    'temizlik': 'Temizlik kontrollerimizi sıklaştırdık.',
    'ortam': 'Mekan düzenimizi ve konforunu iyileştirmek için not aldık.',
}
ASPECT_PRAISE = {
    'servis': 'ekibimiz hakkındaki güzel sözleriniz',
    'lezzet': 'ürünlerimizi beğenmeniz',
    'fiyat': 'fiyatlarımızı uygun bulmanız',
    'temizlik': 'temizliğimize gösterdiğiniz ilgi',
    'ortam': 'mekanımızı beğenmeniz',
}


def _cap(s):
    return s[:1].upper() + s[1:]


def _first_name(author):
    name = (author or '').strip().split(' ')[0]
    if not name or name.lower().startswith(('müşteri', 'google', 'misafir', 'anonim', 'qr')):
        return None
    return name


def template_reply(review, business_name, tone='samimi'):
    text = review.get('text') or ''
    rating = review.get('rating')
    _, label = analyze_text(text)
    if rating is not None:
        label = 'positive' if rating >= 4 else 'negative' if rating <= 2 else label

    aspects = aspect_scores([text]) if text else []
    complaint = next((a['key'] for a in aspects if a['negative'] > 0), None)
    praise = next((a['key'] for a in aspects if a['positive'] > 0), None)

    name = _first_name(review.get('author_name') or review.get('author'))
    if tone == 'resmi':
        greeting = f'Sayın {name},' if name else 'Değerli misafirimiz,'
        sign = f'Saygılarımızla,\n{business_name}'
    else:
        greeting = f'Merhaba {name},' if name else 'Merhaba,'
        sign = f'Sevgiler,\n{business_name} ekibi'

    if label == 'positive':
        middle = 'Güzel yorumunuz için çok teşekkür ederiz!'
        middle += f' {_cap(ASPECT_PRAISE[praise])} bizi çok mutlu etti.' if praise else ' Sizi ağırlamak bizi çok mutlu etti.'
        closing = 'Sizi yeniden aramızda görmeyi dört gözle bekliyoruz.'
    elif label == 'negative':
        if complaint:
            middle = f'{_cap(ASPECT_APOLOGY[complaint])} için içtenlikle özür dileriz. {ASPECT_FIX[complaint]}'
        else:
            middle = 'Beklentilerinizi karşılayamadığımız için içtenlikle özür dileriz. Geri bildiriminizi ekibimizle paylaştık.'
        closing = 'Bir dahaki ziyaretinizde size çok daha iyi bir deneyim yaşatmak isteriz.'
    else:
        middle = 'Değerlendirmeniz için teşekkür ederiz.'
        if complaint:
            middle += f' {ASPECT_FIX[complaint]}'
        closing = 'Önerileriniz bizim için çok değerli; sizi tekrar ağırlamak isteriz.'

    return f'{greeting}\n\n{middle} {closing}\n\n{sign}'


def draft_reply(review, business_name='İşletmemiz', tone='samimi'):
    """Dönen yapı: {'reply': str, 'source': 'gemini' | 'template'}"""
    tone = tone if tone in TONES else 'samimi'
    if ai_client.is_configured() and (review.get('text') or '').strip():
        prompt = f"""Sen "{business_name}" adlı işletmenin sahibisin. Aşağıdaki müşteri yorumuna Google'da
paylaşılacak bir yanıt yaz.
- Ton: {TONES[tone]}
- Türkçe, en fazla 4 cümle; müşterinin adını biliyorsan kullan.
- Olumsuz yorumda savunmaya geçme: özür dile, somut bir iyileştirme belirt.
- Olumlu yorumda teşekkür et, övülen şeye özellikle değin.
- Yorumda olmayan bir şey uydurma; indirim ya da hediye vaat etme.
- Sonda işletme adıyla imza at. Yalnızca yanıt metnini döndür.

Müşteri: {review.get('author_name') or review.get('author') or 'Bilinmiyor'}
Puan: {review.get('rating') if review.get('rating') is not None else 'yok'} / 5
Yorum: {review.get('text')}"""
        try:
            reply = ai_client.generate_text(prompt)
            if reply:
                return {'reply': reply, 'source': 'gemini'}
        except ai_client.AIError as exc:
            print(f'Gemini yanıt taslağı hatası: {exc}')
    return {'reply': template_reply(review, business_name, tone), 'source': 'template'}
