# SentiMap — Ekip Çalışma Rehberi

Bu dosya ekibin nasıl çalıştığını anlatır. **İlk kez katılıyorsan baştan sona oku**, sonra [haftanın görev dosyasına](haftalar/) geç.

---

## 1. Ekip ve roller

Roller sabittir: herkes kendi alanında uzmanlaşır.

| Kişi | GitHub | Rol | Ne yapar | Çıktısı |
| --- | --- | --- | --- | --- |
| Yönetici | `Aykuutt` | 👑 Yönetici | Görev dağıtır, karar verir, son onayı verip birleştirir | — |
| Sude Çukurtaş | `sudecukurtas` | 🔍 Araştırma | Müşteri, rakip, pazar, kaynak araştırması | `docs/arastirma/` altında rapor (PR ile) |
| Ece Aktürk | `ece-naz` | 🧪 Test | Hata, açık ve kullanım sorunu bulur | `docs/testler/` altında rapor + GitHub issue'ları |
| Nuri Enes Seyhan | `seyhannurienes-afk` | 🛠 Backend | Sunucu, veritabanı, analiz (`backend/`) | Kod (PR ile) |
| Tuana Gürkan | `tuanagurkan77` | 🎨 Arayüz | Ekranlar, metinler, tasarım (`frontend/`) | Kod (PR ile) |
| Dilara Başer | `baserdilara94-ui` | 📋 GitHub Koordinatörü | Otomasyon, pano, dokümantasyon, PR kalite kontrolü | `.github/`, `docs/` (PR ile) |

## 2. Kontrol zinciri

**Hiçbir iş tek kişinin onayıyla `main`'e girmez.** Her işi başka biri kontrol eder:

| İşi yapan | Kontrol eden | Neye bakar |
| --- | --- | --- |
| Sude (araştırma) | **Ece** | Kaynak linkleri gerçekten açılıyor ve bilgiyi doğruluyor mu? |
| Ece (test) | **Nuri Enes** | Bildirilen hatalar gerçekten tekrar ediyor mu? |
| Nuri Enes (backend) | **Tuana** | Kod anlaşılır mı, testleri var mı, `npm test` geçiyor mu? |
| Tuana (arayüz) | **Sude** | Kullanıcı gözüyle anlaşılır mı, mobilde ve koyu modda düzgün mü? |
| Dilara (GitHub) | **Yönetici** | Otomasyon çalışıyor mu, dokümanlar doğru mu? |

- **Dilara** tüm PR'larda **ikinci kontrolcüdür** (kontrol listesi dolu mu, ekran görüntüsü var mı, testler geçmiş mi).
- Kod PR'larına yönetici de yapay zekâ asistanıyla (Claude) bakar.
- **Son onay ve birleştirme (merge) her zaman yöneticidedir.** Kendi PR'ını kimse birleştirmez.

> GitHub'da `main` dalı kilitlidir: doğrudan yazılamaz, PR'lar en az 1 onay almadan birleşmez.

## 3. Haftanın akışı

| Gün | Ne olur | Kim |
| --- | --- | --- |
| **Gün 1** | Haftanın görev dosyası (`docs/haftalar/hafta-XX.md`) yayınlanır, panoya kartlar açılır | Yönetici, Dilara |
| **Gün 1–3** | Herkes kendi dalında çalışır. Ece'nin metin sorunları listesi **3. gün** hazır olur (Tuana kullanacak) | Herkes |
| **Gün 5** | **PR'lar açılır** (son gün değil! kontrolcünün zamanı olsun) | Herkes |
| **Gün 5–6** | Kontrolcüler PR'lara bakar, düzeltmeler yapılır | Kontrol zinciri |
| **Gün 7** | 20 dk toplantı: herkes yaptığını gösterir; onaylı PR'lar birleştirilir; Dilara notları `docs/toplantilar/` altına yazar | Herkes |

Takıldığın an **beklemeden** yaz: önce kontrolcüne, çözülmezse yöneticiye.

## 4. Kurulum (bir kez)

Gerekenler:
- [Git](https://git-scm.com)
- [Node.js](https://nodejs.org) **20.19+ veya 22.12+** (Vite 8, Node 18 ile çalışmaz; güncel LTS sürümü önerilir)
- [Python](https://www.python.org) **3.11 veya 3.12** *(Python 3.13'te aşağıdaki `psycopg2-binary` notuna bakın)*

```bash
git clone https://github.com/Aykuutt/SentiMap.git
cd SentiMap
npm run setup      # Python ortamı (.venv), paketler ve .env dosyası
npm run dev        # Frontend (http://localhost:5173) + Backend (http://localhost:8080)
```

Kurulumun çalıştığını doğrulamak için:
- Tarayıcıda **http://localhost:5173** adresini açın (tanıtım sayfası görünmeli).
- Yeni bir terminalde `npm test` (backend testleri — `.env` veya API anahtarı olmadan da geçer) ve `npm run build` (frontend derlemesi) komutlarını deneyin.

**Anahtarlar (`.env` dosyası, proje kökünde):**
- `GEMINI_API_KEY` — **kendi** ücretsiz anahtarını al: <https://aistudio.google.com> → *Get API key*. Kart istemez.
- `GOOGLE_PLACES_API_KEY` — **boş bırak.** Bu anahtar ücretli bir hesaba bağlı ve paylaşılmaz. Site anahtarsız da çalışır (işletme elle eklenir, yorumlar yapıştırılır).
- `.env` dosyasını düzenledikten sonra çalışan `npm run dev` penceresini `Ctrl+C` ile kapatıp yeniden başlatın.
- Panele girmek için: tanıtım sayfasında **Demoyu inceleyin**, ya da **Giriş yap** → işletme adı yaz → PIN `1234`.

**Sık karşılaşılan kurulum sorunları (özellikle Windows):**
- **`Error: pg_config executable not found` (`psycopg2-binary==2.9.9` hatası):** Makinede **Python 3.13** kuruluysa `psycopg2-binary==2.9.9` için hazır paket olmadığından `npm run setup` bu hatayla durur. En temiz çözüm **Python 3.11 veya 3.12** kurup `backend/.venv` klasörünü silerek `npm run setup` komutunu tekrar çalıştırmaktır. Python 3.13 ile devam etmek isterseniz `psycopg2-binary` yalnızca üretimdeki PostgreSQL için kullanıldığından (yerelde SQLite çalışır) paketleri şu şekilde kurabilirsiniz:
  ```bash
  # Windows (PowerShell / CMD) — proje kökünde:
  backend\.venv\Scripts\python.exe -m pip install Flask==3.0.3 Flask-Cors==4.0.1 Flask-SQLAlchemy==3.1.1 SQLAlchemy==2.0.49 python-dotenv==1.0.1 requests==2.34.0 google-genai==3.6.1 gunicorn==22.0.0
  npm --prefix frontend install
  copy .env.example .env
  ```
- **Windows'ta `python` komutu Microsoft Store'u açıyor veya bulunamıyor:** Python kurulum ekranında mutlaka **"Add python.exe to PATH"** seçeneğini işaretleyin ve terminali kapatıp yeniden açın.
- **PowerShell'de `running scripts is disabled` hatası:** PowerShell'de bir kez `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` çalıştırın ya da komutları **Git Bash** / **Command Prompt (CMD)** üzerinden verin.
- **`.env` dosyası oluşmadıysa:** `npm run setup` yarıda hata verirse `.env` kopyalanmadan çıkabilir. Proje kökünde `.env.example` dosyasını `.env` adıyla kopyalayın (`copy .env.example .env` veya macOS/Linux'ta `cp .env.example .env`).

## 5. Bir görevi yapma adımları

```bash
git checkout main
git pull                                   # her zaman güncel main'den başla
git checkout -b feat/hafta-01-qr-spam      # dal adı görev dosyasında yazar
# ... çalış ...
git add -A
git commit -m "feat: QR formuna spam koruması"
git push -u origin feat/hafta-01-qr-spam
```

Sonra GitHub'da **Compare & pull request** → açıklamadaki kontrol listesini doldur → **Reviewers** kısmına kontrolcünü ekle → PR'ı aç.

**Dal adları:**

| Tür | Örnek |
| --- | --- |
| Yeni özellik | `feat/hafta-01-qr-spam` |
| Hata düzeltme | `fix/23-mobil-menu-tasmasi` (23 = issue no) |
| Araştırma | `arastirma/hafta-01-google-api` |
| Test raporu | `test/hafta-01-kullanim-testi` |
| Doküman / GitHub ayarı | `docs/hafta-01-ci` |

## 6. Neyin nereye konacağı

```
SentiMap/
├── CLAUDE.md                  ← yapay zekâ asistanlarının okuduğu proje kuralları
├── docs/
│   ├── CALISMA-REHBERI.md     ← bu dosya
│   ├── haftalar/              ← haftalık görev dosyaları (yönetici yayınlar)
│   ├── arastirma/             ← 🔍 Sude'nin raporları:  hafta-01-google-api.md
│   ├── testler/               ← 🧪 Ece'nin raporları:   hafta-01-kullanim-testi.md
│   └── toplantilar/           ← 📋 Dilara'nın notları:  hafta-01.md
├── .github/                   ← 📋 Dilara: şablonlar ve otomatik kontroller (workflows/)
├── backend/                   ← 🛠 Nuri Enes
│   ├── app/routes/            ←   API uçları
│   ├── app/services/          ←   analiz, Gemini, Places, rakipler
│   └── tests/                 ←   her backend değişikliğinin testi buraya
└── frontend/src/              ← 🎨 Tuana
    ├── views/landing/         ←   tanıtım sayfası
    ├── views/business/        ←   işletme paneli bölümleri
    ├── views/feedback/        ←   müşterinin QR ile açtığı form
    └── ui/                    ←   ortak bileşenler — yeni bileşen yazmadan önce buraya bak
```

**Hata bulunca:** GitHub → *Issues* → *New issue* → **Hata bildirimi** şablonu.
**Fikir gelince:** *New issue* → **Yeni fikir** şablonu.

## 7. Yapay zekâyla çalışma kuralları

Görevleri yapay zekâ ile yapmak serbest ve önerilir. Ama:

1. **Proje kurallarını ona okut.** Claude Code `CLAUDE.md`'yi kendisi okur. Başka bir araç kullanıyorsan sohbetin başında `CLAUDE.md`'yi yapıştır.
2. **Söylediğini doğrula.**
   - Araştırmada **her bilgiye kaynak linki** zorunlu; en az 3 linki kendin açıp kontrol et. Yapay zekâ fiyat ve özellik uydurabilir.
   - Testte bulunan her hatayı **kendin tekrar dene**.
   - Kodda `npm test` ve `npm run build` **kendi bilgisayarında** geçmeden PR açma.
3. **Gerçek insan işini ona yaptırma.** Görüşmeler gerçek kişilerle yapılır; yapay zekâ sadece soru hazırlar ve not özetler.
4. **Gizli bilgi verme.** `.env` içeriğini, anahtarları, şifreleri sohbete yapıştırma.
5. **Görevin dışındaki dosyalara dokundurma.** Aynı hafta başkası o dosyada çalışıyor olabilir. Dokunmak zorundaysan PR açıklamasında yaz.

## 8. Kesin kurallar

- 💳 **Herhangi bir sitede kart bilgisi istenirse DUR, yöneticiye sor.** Bu dönemde ücretli hiçbir şey kullanılmıyor.
- 🔒 **Güvenlik açıkları GitHub'a yazılmaz.** Repo herkese açık; bulunan açık doğrudan yöneticiye özelden iletilir.
- 🧪 Güvenlik testleri **yalnızca kendi bilgisayarında** (localhost). Başka hiçbir siteye denenmez.
- 📝 Test için yazılan yorumlar **test verisidir**; gerçek müşteri yorumu gibi sunulmaz.
- 🚫 Google Haritalar'dan veri kazıma (scraping) yok.
- 🚫 `.env` dosyası asla commit edilmez.
