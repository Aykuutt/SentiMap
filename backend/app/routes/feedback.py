"""
QR geri bildirim API'si.

  POST /api/feedback/pages                      işletme için geri bildirim sayfası oluşturur (kod + sahip anahtarı)
  GET  /api/feedback/pages/<code>               müşteri formu için işletme adı (herkese açık)
  POST /api/feedback/pages/<code>/entries       müşteri puan + yorum bırakır (herkese açık)
  GET  /api/feedback/pages/<code>/entries       işletme yorumları okur (X-Owner-Token başlığı gerekir)
"""
import hmac
import secrets

from flask import jsonify, request

from app.models import db
from app.models.feedback import Feedback, FeedbackPage
from app.routes import api_bp
from app.services.rate_limit import RATE_LIMIT_MESSAGE, feedback_limiter

MAX_TEXT = 1000
MAX_NAME = 60


def _client_ip():
    # Cloud Run gibi bir vekil sunucunun arkasında remote_addr vekilin adresidir; gerçek istemci
    # X-Forwarded-For'un ilk değeridir. Bu başlık taklit edilebilir, ama o durumda da sayfa başı sınır korur.
    forwarded = request.headers.get('X-Forwarded-For', '')
    return forwarded.split(',')[0].strip() or request.remote_addr or 'bilinmiyor'


def _page_or_404(code):
    page = FeedbackPage.query.filter_by(public_code=code).first()
    if not page:
        return None, (jsonify({'status': 'error', 'message': 'Geri bildirim sayfası bulunamadı.'}), 404)
    return page, None


@api_bp.route('/feedback/pages', methods=['POST'])
def feedback_create_page():
    data = request.json or {}
    name = (data.get('name') or '').strip()[:150]
    if not name:
        return jsonify({'status': 'error', 'message': 'İşletme adı gerekli.'}), 400
    page = FeedbackPage(
        public_code=secrets.token_urlsafe(9),
        owner_token=secrets.token_urlsafe(32),
        place_id=(data.get('place_id') or None),
        name=name,
        category=(data.get('category') or 'Restoran')[:30],
    )
    db.session.add(page)
    db.session.commit()
    return jsonify({'code': page.public_code, 'owner_token': page.owner_token, 'name': page.name}), 201


# Demo: son 3 haftaya yayılmış örnek QR geri bildirimleri (sunum ve deneme için; açıkça "demo" işaretli işletmeye yazılır)
DEMO_FEEDBACK = [
    (20, 5, 'Kahveler çok taze, barista çok samimi. Kesinlikle tekrar geleceğim.', 'Elif'),
    (17, 2, 'Sipariş çok geç geldi, garson da ilgisizdi.', None),
    (15, 4, 'Cheesecake harika ama hafta sonu biraz bekledik.', 'Mert'),
    (12, 3, 'Fena değil ama fiyatlar biraz pahalı, porsiyon az.', None),
    (9, 5, 'Mekan ferah ve temiz, çalışmak için ideal.', 'Zeynep'),
    (6, 2, 'Masalar kirliydi, servis yavaştı.', None),
    (3, 5, 'Latte efsane, çalışanlar güler yüzlü!', 'Can'),
    (1, 4, 'Tatlılar lezzetli, sadece müzik biraz yüksekti.', 'Deniz'),
]


@api_bp.route('/feedback/demo-page', methods=['POST'])
def feedback_demo_page():
    from datetime import datetime, timedelta

    data = request.json or {}
    name = (data.get('name') or 'Moda Kahve (Demo)').strip()[:150]
    page = FeedbackPage(
        public_code=secrets.token_urlsafe(9),
        owner_token=secrets.token_urlsafe(32),
        name=name,
        category=(data.get('category') or 'Kafe')[:30],
    )
    db.session.add(page)
    db.session.flush()
    now = datetime.utcnow()
    for days_ago, rating, text, author in DEMO_FEEDBACK:
        db.session.add(Feedback(
            page_id=page.id, rating=rating, text=text, author_name=author,
            created_at=now - timedelta(days=days_ago, hours=rating),
        ))
    db.session.commit()
    return jsonify({'code': page.public_code, 'owner_token': page.owner_token, 'name': page.name}), 201


@api_bp.route('/feedback/pages/<code>', methods=['GET'])
def feedback_page_info(code):
    page, error = _page_or_404(code)
    if error:
        return error
    return jsonify(page.public_dict()), 200


@api_bp.route('/feedback/pages/<code>/entries', methods=['POST'])
def feedback_submit(code):
    page, error = _page_or_404(code)
    if error:
        return error
    data = request.json or {}
    if data.get('website'):  # bot tuzağı: görünmeyen alan doldurulmuşsa sessizce kabul et, kaydetme
        return jsonify({'status': 'success'}), 201
    try:
        rating = int(data.get('rating'))
    except (TypeError, ValueError):
        rating = 0
    if not 1 <= rating <= 5:
        return jsonify({'status': 'error', 'message': 'Lütfen 1 ile 5 arasında bir puan verin.'}), 400
    text = (data.get('text') or '').strip()
    if len(text) > MAX_TEXT:
        return jsonify({'status': 'error', 'message': f'Yorum en fazla {MAX_TEXT} karakter olabilir.'}), 400
    author = (data.get('author_name') or '').strip()[:MAX_NAME] or None

    # Hız sınırı: yalnızca geçerli gönderimler sayılır; IP yalnızca bellekteki sayaçta anahtar olur, kaydedilmez
    if not feedback_limiter.hit(page.public_code, _client_ip()):
        return jsonify({'status': 'error', 'message': RATE_LIMIT_MESSAGE}), 429

    db.session.add(Feedback(page_id=page.id, rating=rating, text=text, author_name=author))
    db.session.commit()
    return jsonify({'status': 'success'}), 201


@api_bp.route('/feedback/pages/<code>/entries', methods=['GET'])
def feedback_list(code):
    page, error = _page_or_404(code)
    if error:
        return error
    token = request.headers.get('X-Owner-Token', '')
    if not hmac.compare_digest(token.encode(), page.owner_token.encode()):
        return jsonify({'status': 'error', 'message': 'Bu geri bildirimleri görme yetkiniz yok.'}), 403
    entries = Feedback.query.filter_by(page_id=page.id).order_by(Feedback.created_at.desc()).limit(500).all()
    return jsonify({'name': page.name, 'entries': [e.as_review() for e in entries]}), 200
