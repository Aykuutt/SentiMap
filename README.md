# SentiMap

B2C (müşteriler) için harita tabanlı yorumlama platformu ve B2B (işletmeler) için yapay zekâ destekli duygu analizi ve rakip analizi portalı.

**Teknolojiler:** React (Vite) · TailwindCSS · Python (Flask) · Google Places API · Google Gemini

- **İşletme paneli:** Yorum duygu analizi, anahtar kelimeler, rakip karşılaştırması ve aksiyon planı.
- **Gezgin paneli:**
  - *Gezi Planla* (GezginAsistan): 4 adımlı tercih anketi, 3 alternatif rota, rota haritası ve planı sohbetle düzenleme.
  - *Mekan Keşfet*: Yakındaki mekanların müşteri yorumlarının özeti.

## Hızlı başlangıç

Gereksinimler: **Node.js 18+** ve **Python 3.11+**

```bash
npm run setup   # bir kez: Python ortamı, tüm paketler ve .env dosyası
npm run dev     # frontend + backend birlikte başlar
```

Tarayıcıda **http://localhost:5173** adresini açın. Tek terminalde iki sunucunun çıktısı `[web]` ve `[api]` önekleriyle görünür; **Ctrl+C** ikisini birden durdurur.

## Komutlar

| Komut | Ne yapar |
| --- | --- |
| `npm run setup` | `backend/.venv` oluşturur, Python ve Node paketlerini kurar, `.env.example`'dan `.env` üretir |
| `npm run dev` | Geliştirme: Vite (5173, anında yenileme) + Flask (8080). `/api` istekleri Vite üzerinden Flask'a gider |
| `npm start` | Üretim benzeri: frontend'i `backend/dist`'e derler, her şeyi tek Flask sunucusundan yayınlar → http://localhost:8080 |
| `npm run build` | Yalnızca frontend'i `backend/dist`'e derler |
| `npm test` | Backend birim testlerini çalıştırır |

## Yapılandırma

Tüm ayarlar proje kökündeki **tek `.env` dosyasında**. Anahtarlar yalnızca backend'de kalır, tarayıcıya gönderilmez. Anahtarlar olmadan da uygulama çalışır: haritalar OpenStreetMap ile çizilir, işletme panelinde yorumlar elle yapıştırılarak analiz edilir.

| Değişken | Ne için | Ücret |
| --- | --- | --- |
| `GEMINI_API_KEY` | Gezi planı, yoruma özel öneriler, rakip özetleri | Ücretsiz katman (kart gerekmez, günlük kota var) |
| `GEMINI_MODEL` | İsteğe bağlı model adı; boşsa erişilebilen en yeni Flash modeli otomatik seçilir | — |
| `GOOGLE_PLACES_API_KEY` | İşletme arama, Google yorumları, mekan keşfi, rakip analizi | Aylık ücretsiz kota; faturalandırma hesabı (kart) gerekir |
| `DATABASE_URL` | Varsayılan yerel SQLite; üretimde PostgreSQL | — |

`.env` git'e eklenmez; anahtarlarınızı yalnızca bu dosyaya yazın. Değiştirdikten sonra `npm run dev`'i yeniden başlatın.

### Gemini anahtarı (ücretsiz)

1. https://aistudio.google.com adresinde Google hesabınızla oturum açın.
2. **Get API key → Create API key** ile anahtar oluşturun.
3. `.env` içinde `GEMINI_API_KEY=` satırına yapıştırın.

Ücretsiz katmanın günlük istek sınırı vardır (AI Studio'daki rate limit sayfasından görülebilir) ve ücretsiz kullanımda gönderilen içerik Google tarafından ürün geliştirmede kullanılabilir.

### Google Places anahtarı

1. https://console.cloud.google.com adresinde yeni bir proje oluşturun ve faturalandırma hesabı bağlayın.
2. **APIs & Services → Library** bölümünden **Places API (New)**'i etkinleştirin. (Eski "Places API" gerekmez.)
3. **APIs & Services → Credentials → Create credentials → API key** ile anahtar oluşturun.
4. Anahtarı düzenleyip **API restrictions** kısmında yalnızca **Places API (New)**'i seçin.
5. **Places API (New) → Quotas** bölümünden günlük istek sınırı koyun; **Billing → Budgets & alerts** ile bütçe uyarısı ekleyin.
6. `.env` içinde `GOOGLE_PLACES_API_KEY=` satırına yapıştırın.

Maliyeti düşük tutmak için uygulama liste aramalarında yorum istemez. Yorumlar yalnızca bir işletme açıldığında çekilir, rakip analizi de yalnızca **Rakipler** sekmesi açıldığında çalışır.

## Dağıtım (tek servis)

Kökteki `Dockerfile` frontend'i derler ve Flask ile birlikte tek imajda paketler:

```bash
docker build -t sentimap .
docker run -p 8080:8080 -e GEMINI_API_KEY=... -e GOOGLE_PLACES_API_KEY=... sentimap
```

## Proje yapısı

```
SentiMap/
├── package.json        # kök komutlar (setup, dev, start, test)
├── scripts/            # komutların Node betikleri (ek paket gerektirmez)
├── .env.example        # tek yapılandırma şablonu
├── Dockerfile          # frontend + backend tek imaj
├── frontend/           # React + Vite arayüzü
└── backend/            # Flask API (+ derlenmiş arayüz: backend/dist)
```
