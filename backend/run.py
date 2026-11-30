import os
from pathlib import Path

from dotenv import load_dotenv

# .env dosyaları uygulama import edilmeden ÖNCE yüklenmeli: servisler (Gemini) anahtarı import anında okur.
# Önce proje kökündeki ortak .env, varsa backend/.env (eski kurulumlarla uyumluluk için).
BACKEND_DIR = Path(__file__).resolve().parent
load_dotenv(BACKEND_DIR.parent / '.env')
load_dotenv(BACKEND_DIR / '.env')

from app import create_app  # noqa: E402

# Application Factory ile Flask uygulamasını oluşturuyoruz
app = create_app()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8080))
    debug = os.environ.get('FLASK_ENV', 'development') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)
