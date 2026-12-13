import os
from flask import Flask, render_template, send_from_directory
from flask_cors import CORS
from app.models import db
from app.routes import api_bp

# Geliştirme sunucusu adresleri: ALLOWED_ORIGINS tanımlı değilse yalnızca bunlara izin verilir.
DEFAULT_ALLOWED_ORIGINS = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:8080',
    'http://127.0.0.1:8080',
]

DEFAULT_MAX_REQUEST_MB = 2

# CSP yalnızca çerçeveye gömülmeyi kapatır (frame-ancestors); script/stil kurallarına
# dokunmadığı için sitenin çalışmasını etkilemez.
SECURITY_HEADERS = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "frame-ancestors 'none'",
    'Referrer-Policy': 'strict-origin-when-cross-origin',
}

_TRUE_VALUES = {'1', 'true', 'evet', 'yes', 'on'}


def debug_enabled(env=None):
    """Hata ayıklama modu yalnızca FLASK_DEBUG açıkça '1' / 'true' verilirse açılır."""
    env = os.environ if env is None else env
    return str(env.get('FLASK_DEBUG', '')).strip().lower() in _TRUE_VALUES


def allowed_origins(env=None):
    """ALLOWED_ORIGINS'i (virgülle ayrılmış) listeye çevirir; boşsa yalnızca localhost."""
    env = os.environ if env is None else env
    raw = env.get('ALLOWED_ORIGINS', '')
    origins = [o.strip().rstrip('/') for o in raw.split(',') if o.strip()]
    return origins or list(DEFAULT_ALLOWED_ORIGINS)


def max_request_bytes(env=None):
    """İstek gövdesi sınırı (bayt). MAX_REQUEST_MB geçersizse varsayılan 2 MB."""
    env = os.environ if env is None else env
    try:
        mb = float(env.get('MAX_REQUEST_MB', DEFAULT_MAX_REQUEST_MB))
    except (TypeError, ValueError):
        mb = DEFAULT_MAX_REQUEST_MB
    if mb <= 0:
        mb = DEFAULT_MAX_REQUEST_MB
    return int(mb * 1024 * 1024)

def create_app():
    """
    Mekanly Monolitik Application Factory.
    Flask uygulamasını ayağa kaldırır, yapılandırır ve modülleri bağlar.
    """
    # Flask uygulamasını static ve templates klasörlerini tanımlayarak oluşturuyoruz.
    # Dinamik olarak 'dist' klasörünün varlığına göre üretim ve geliştirme modlarını destekliyoruz.
    base_dir = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))
    dist_dir = os.path.join(base_dir, 'dist')
    
    if os.path.exists(dist_dir):
        app = Flask(
            __name__,
            static_folder=os.path.join(dist_dir, 'assets'),
            static_url_path='/assets',
            template_folder=dist_dir
        )
    else:
        app = Flask(
            __name__,
            static_folder='static',
            template_folder='templates'
        )

    # 1. Veritabanı Yapılandırması (Zorunlu Hekaton Kuralı)
    # SQLAlchemy database bağlantı URI'si asla hardcoded olmamalıdır!
    app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get(
        'DATABASE_URL', 
        'sqlite:///hekaton_local.db'
    )
    # SQLAlchemy'nin arka plandaki sinyal takibini kapatarak performans kazanımı sağlıyoruz.
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

    # Veritabanı nesnemizi Flask uygulamasına bağlıyoruz.
    db.init_app(app)

    # 2. CORS Yapılandırması
    # İzin verilen adresler ALLOWED_ORIGINS'ten (virgülle ayrılmış) gelir; tanımlı değilse
    # yalnızca localhost adresleri. Yalnızca '/api/*' rotalarına uygulanır.
    CORS(app, resources={r"/api/*": {"origins": allowed_origins()}})

    # 2b. İstek gövdesi boyut sınırı (MAX_REQUEST_MB, varsayılan 2 MB). Aşılırsa 413.
    app.config['MAX_CONTENT_LENGTH'] = max_request_bytes()

    @app.errorhandler(413)
    def request_too_large(_err):
        return {"error": "Gönderdiğiniz veri çok büyük. Lütfen daha kısa bir içerikle tekrar deneyin."}, 413

    # 2c. Temel güvenlik başlıkları (her yanıta; route kendi değerini verdiyse ona dokunulmaz)
    @app.after_request
    def add_security_headers(response):
        for name, value in SECURITY_HEADERS.items():
            response.headers.setdefault(name, value)
        return response

    # 3. Blueprint Register (Zorunlu Hekaton Kuralı)
    # api_bp blueprint'i bu kısımda sisteme kaydedilmektedir.
    app.register_blueprint(api_bp)

    # 4. Monolitik Single Page Application (SPA) Rotaları ve Fallback
    # API dışındaki tüm HTTP istekleri React Router'ın client tarafında handle etmesi için templates/index.html'e yönlendirilir.
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def catch_all(path):
        # Eğer istek bir statik dosya değilse veya api rotası değilse React SPA index.html'i döndürülür.
        if path.startswith('api/'):
            # API istekleri yanlışlıkla buraya düşerse 404 döndürülür
            return {"error": "Not Found"}, 404
        # dist kökündeki gerçek dosyalar (favicon.svg vb.) olduğu gibi sunulur
        if path and os.path.exists(dist_dir) and os.path.isfile(os.path.join(dist_dir, path)):
            return send_from_directory(dist_dir, path)
        return render_template('index.html')

    # SQLite üzerinde hızlı local testler ve jürinin kolay çalıştırması için
    # Veritabanı tabloları uygulama ayağa kalkarken otomatik olarak oluşturulur.
    with app.app_context():
        try:
            db.create_all()
        except Exception as e:
            # Postgresql bağlantı hataları gibi durumlarda uygulamanın çökmesini önlemek için log atıyoruz
            app.logger.warning(f"Database tabloları otomatik oluşturulamadı (Normal olabilir, DB sunucusu kapalıysa): {e}")

    return app
