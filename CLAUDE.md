# SentiMap — yapay zekâ asistanları için proje kuralları

Bu dosyayı Claude Code ve benzeri asistanlar her oturumda okur. Ekipteki herkesin asistanı aynı kurallarla çalışsın diye buradadır. Ekip çalışma düzeni için: [docs/CALISMA-REHBERI.md](docs/CALISMA-REHBERI.md).

## Ürün

Kafe ve restoranlar için müşteri yorumu yönetimi (duygu analizi, konu puanları, yanıt asistanı, QR geri bildirim, rakip sıralaması, haftalık özet, PDF rapor) + gezginler için gezi planlayıcı. Hedef: gerçekten satılabilir bir ürün.

## Komutlar (proje kökünde)

| Komut | Ne yapar |
| --- | --- |
| `npm run setup` | İlk kurulum (Python ortamı, paketler, `.env`) |
| `npm run dev` | Frontend (5173) + backend (8080) birlikte |
| `npm test` | Backend testleri (pytest) |
| `npm run build` | Frontend'i derler — PR'dan önce mutlaka geçmeli |
| `npm --prefix frontend run lint` | ESLint |

## Nerede ne var

```
frontend/src/
  App.jsx                    # yönlendirme: tanıtım sayfası, #giris, #basla, paneller
  ui/ui.jsx                  # ORTAK BİLEŞENLER: Card, Button, SegmentedControl, Badge, Sheet,
                             #   TextField, OptionCard, IconTile, EmptyState, Skeleton, Stars, Chip
  ui/Brand.jsx               # Logo, LogoMark
  ui/ThemeSwitch.jsx         # açık / koyu / sistem teması
  index.css                  # tasarım değişkenleri (--ui-tint, --brand-a, --viz-pos ...) ve tema
  views/landing/Landing.jsx  # tanıtım sayfası
  views/AuthView.jsx         # giriş / kayıt ekranı
  views/BusinessDashboard.jsx        # işletme paneli iskeleti (menü, bölümler, mobil alt menü)
  views/business/*.jsx       # panel bölümleri, sihirbaz, haftalık özet, PDF rapor, QR
  views/customer/            # gezgin paneli
  views/feedback/FeedbackPage.jsx    # müşterinin QR ile açtığı form
  services/api.js            # tüm backend istekleri buradan
backend/app/
  routes/__init__.py         # API uçları (/api/analyze, /api/places/..., /api/reviews/reply ...)
  routes/feedback.py         # QR geri bildirim uçları (/api/feedback/...)
  services/sentiment.py      # Türkçe duygu ve konu analizi
  services/*.py              # Places, Gemini, rakip analizi, yanıt asistanı, gezi planı
backend/tests/               # pytest testleri — backend değişikliğinde test ekle
docs/                        # ekip rehberi, haftalık görevler, araştırma ve test raporları
```

## Kod kuralları

- **Arayüz metinleri Türkçe ve "siz" diliyle.** Kısa, sade, jargonsuz ("duygu skoru" yerine mümkünse "müşteri memnuniyeti").
- **Yeni bileşen yazmadan önce `ui/ui.jsx`'e bak**; varsa onu kullan. Renkleri sabit yazma, `index.css`'teki değişkenleri kullan (`text-label`, `bg-surface`, `var(--ui-tint)` ...).
- Her arayüz değişikliğini **açık + koyu modda** ve **telefon genişliğinde (~390px)** kontrol et.
- Yeni npm / pip paketi eklemeden önce ekibe sor; PR açıklamasında nedenini yaz.
- Backend'e yeni uç eklediysen `backend/tests/` altına testini yaz.
- Kodu yalnızca görevde yazan dosyalarda değiştir. Başka dosyaya dokunman gerekiyorsa PR açıklamasında belirt (aynı hafta başka biri o dosyada çalışıyor olabilir).

## Kesin yasaklar

- `.env` dosyasını, API anahtarlarını, şifreleri **asla** commit etme, PR'a ya da sohbete yapıştırma.
- Google Haritalar'dan **veri kazıma (scraping) yok**. Yorumlar yalnızca resmi API, elle yapıştırma veya QR ile gelir.
- **Uydurma yorumu gerçekmiş gibi** sunma. Test ve demo verisi açıkça "örnek / test" diye işaretlenir.
- `main` dalına **doğrudan push yok**. Her iş kendi dalında, PR ile gelir.
- Güvenlik testleri **yalnızca kendi sitemizde** (localhost / bizim sunucumuz).

## Dal ve commit

- Dal adı: `feat/hafta-02-qr-masa-karti`, `fix/12-mobil-menu`, `arastirma/hafta-01-rakipler`, `test/hafta-01-genel`
- Commit mesajı kısa ve ne yapıldığını söylesin: `feat: QR masa kartı yazdırma`, `fix: mobilde alt menü taşması`
- PR açmadan önce: `npm run build` ve `npm test` geçmeli, arayüz değiştiyse ekran görüntüsü eklenmeli.
