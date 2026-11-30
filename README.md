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

Tüm ayarlar proje kökündeki **tek `.env` dosyasında** (hem frontend hem backend okur). Anahtarlar olmadan da uygulama çalışır; işletme panelinde yorumları elle yapıştırarak analiz yapılabilir.

| Değişken | Ne için |
| --- | --- |
| `VITE_MAPS_API_KEY` | Google Maps / Places: harita, işletme yorumları, rakip analizi |
| `GEMINI_API_KEY` | Yoruma özel aksiyon önerileri ve rakip özetleri |
| `DATABASE_URL` | Varsayılan yerel SQLite; üretimde PostgreSQL adresi |

`.env` git'e eklenmez; anahtarlarınızı yalnızca bu dosyaya yazın.

## Dağıtım (tek servis)

Kökteki `Dockerfile` frontend'i derler ve Flask ile birlikte tek imajda paketler:

```bash
docker build -t sentimap --build-arg VITE_MAPS_API_KEY=... .
docker run -p 8080:8080 -e GEMINI_API_KEY=... -e VITE_MAPS_API_KEY=... sentimap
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
