# SentiMap

Kafe ve restoranlar için müşteri yorumu yönetimi: yorumları okur, neyin sevildiğini ve neyin aksadığını sade bir dille söyler, yanıt taslağı hazırlar ve haftalık aksiyona çevirir. Yanında gezginler için kişisel gezi planlayıcı bulunur.

**Teknolojiler:** React 19 (Vite) · Tailwind CSS v4 · Python (Flask) · Google Places API (New) · Google Gemini · OpenStreetMap

### İşletme paneli

| Bölüm | Ne yapar |
| --- | --- |
| **Genel Bakış** | Duygu skoru, olumlu/olumsuz dağılımı, konu puanları (lezzet, servis, fiyat, temizlik, ortam) |
| **Haftalık özet** | Bu hafta / geçen hafta karşılaştırması, en sık şikâyet, tek tıkla olumsuz yorumlara geçiş |
| **Yorumlar** | Filtrelenebilir yorum listesi ve yapay zekâ **yanıt asistanı** (samimi / resmi ton) |
| **QR Geri Bildirim** | Masalar için QR kod; müşteri uygulama indirmeden puan ve yorum bırakır |
| **Rakipler** | Yakındaki benzer işletmelerle Google puanı ve değerlendirme sayısına göre sıralama |
| **Aksiyon Planı** | Yorumlardan çıkan, önceliklendirilmiş yapılacaklar listesi |
| **PDF rapor** | Tüm analizin yazdırılabilir A4 raporu (tarayıcıdan "PDF olarak kaydet") |

Ayrıca: ilk girişte 3 adımlı **kurulum sihirbazı**, yorum yokken yol gösteren boş durum ekranı, mobilde alt sekme çubuğu ve **açık / koyu / sistem** teması.

### Gezgin paneli

- *Gezi Planla* (GezginAsistan): 4 adımlı tercih anketi, 3 alternatif rota, rota haritası ve planı sohbetle düzenleme.
- *Mekan Keşfet*: Yakındaki mekanların müşteri yorumlarının özeti.

### Tanıtım sayfası ve demo

Giriş yapılmamışken tanıtım sayfası açılır (özellikler, nasıl çalışır, fiyat / erken erişim, SSS). **Giriş yap** (`#giris`) mevcut kullanıcıyı, **Ücretsiz başlayın** (`#basla`) yeni işletme kaydını açar. **Demoyu inceleyin** kayıt olmadan örnek verilerle dolu bir kafe paneli açar. Sunum akışı için [DEMO.md](DEMO.md)'ye bakın.

> **Not:** Hesap sistemi henüz demo aşamasında: işletme girişi yönetici PIN'i ile yapılır (`1234`) ve elle eklenen yorumlar tarayıcıda saklanır. Google İşletme Profili bağlantısı (tüm Google yorumlarının otomatik gelmesi) yol haritasındadır.

## Ekip

Proje 6 kişilik bir ekiple, haftalık görevler hâlinde GitHub üzerinden yürütülüyor. Herkesin sabit bir alanı var ve her iş başka bir ekip üyesinin kontrolünden geçtikten sonra birleştiriliyor.

| Kişi | Rol | Uğraştığı kısımlar |
| --- | --- | --- |
| [@Aykuutt](https://github.com/Aykuutt) | 🧭 **Proje yöneticisi** | Ürün yönü ve kararlar, haftalık görev dağılımı, kod incelemesi ve birleştirme, işletme paneli ve tanıtım sayfasının ana geliştirmesi |
| Sude Çukurtaş · [@sudecukurtas](https://github.com/sudecukurtas) | 🔍 **Araştırma** | Google İşletme Profili API'si, rakip ve pazar araştırması, isim ve marka kontrolü; ayrıca arayüz metinlerinin düzenlenmesi |
| Ece Aktürk · [@ece-naz](https://github.com/ece-naz) | 🧪 **Test** | Baştan sona kullanım testleri, hata bildirimleri, telefon ve koyu mod kontrolleri |
| Nuri Enes Seyhan · [@seyhannurienes-afk](https://github.com/seyhannurienes-afk) | 🛠 **Backend** | Flask API, QR geri bildirim güvenliği (spam koruması), duygu analizi ve backend testleri |
| Tuana Gürkan · [@tuanagurkan77](https://github.com/tuanagurkan77) | 🎨 **Arayüz** | Ekran tasarımı, arayüz metinleri, kullanılabilirlik ve mobil görünüm |
| Dilara Başer · [@baserdilara94-ui](https://github.com/baserdilara94-ui) | 📋 **GitHub koordinatörü** | Otomatik kontroller (GitHub Actions), kurulum rehberi, PR ve issue düzeni, haftalık toplantı notları |

Çalışma düzeni, kontrol zinciri ve haftalık görevler: [docs/CALISMA-REHBERI.md](docs/CALISMA-REHBERI.md) · [docs/haftalar/](docs/haftalar/) · Araştırma raporları: [docs/arastirma/](docs/arastirma/) · Test raporları: [docs/testler/](docs/testler/)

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
| `VITE_WHATSAPP_NUMBER` | Tanıtım sayfasındaki WhatsApp iletişim düğmeleri (ülke koduyla, örn. `905xxxxxxxxx`); boşsa gizlenir | — |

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

Maliyeti düşük tutmak için uygulama liste aramalarında yorum istemez. Yorumlar yalnızca bir işletme açıldığında çekilir, rakip analizi de yalnızca **Rakipler** sekmesi açıldığında çalışır. Google, Places API üzerinden bir işletme için en fazla 5 yorum paylaşır; bu yüzden panel elle yapıştırılan yorumları ve QR geri bildirimlerini de analize katar.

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
├── DEMO.md             # sunum senaryosu
├── frontend/           # React + Vite arayüzü
│   └── src/
│       ├── App.jsx             # tanıtım sayfası / giriş / paneller arası yönlendirme
│       ├── ui/                 # ortak bileşenler (ui.jsx), logo (Brand.jsx), tema (ThemeSwitch.jsx)
│       ├── views/landing/      # tanıtım sayfası
│       ├── views/business/     # işletme paneli bölümleri, sihirbaz, haftalık özet, PDF rapor
│       ├── views/customer/     # gezgin paneli (gezi planı, mekan keşfi)
│       └── services/           # API istemcisi ve demo verileri
└── backend/            # Flask API (+ derlenmiş arayüz: backend/dist)
    ├── app/routes/     # API uçları
    ├── app/services/   # duygu analizi, rakip analizi, Places ve Gemini istemcileri
    └── tests/          # pytest birim testleri
```
