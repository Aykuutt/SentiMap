# Hafta 1 — Baştan sona kullanım testi

**Hazırlayan:** Ece Aktürk · **Kontrol:** Nuri Enes Seyhan · **Tarih:** 06.12.2026 · **Issue:** #3

## 1. Ne test edildi?

SentiMap uygulamasının 11 ekranı yerel kurulum (`http://localhost:5173`) üzerinden kullanıcı gözüyle baştan sona test edildi.

- **Cihaz / tarayıcı:**
  - Masaüstü: Chrome, Windows (1280×800), açık ve koyu tema
  - Telefon görünümü: Chrome DevTools iPhone 12 (390×844), açık ve koyu tema
- **Konsol ve ağ kontrolü:** Test boyunca tarayıcı konsolunda hata (`console.error`) veya başarısız ağ isteği (HTTP 4xx/5xx) oluşmadı.
- **Metin sorunları listesi:** Gün 3 teslimi olarak #9 numaralı issue açılıp `@tuanagurkan77`'ye atandı.
- **Güvenlik bulguları:** Bu testte kritik güvenlik açığı tespit edilmedi (0 adet güvenlik bulgusu).

### Ekran bazlı özet

| # | Ekran | Masaüstü | Mobil (390px) | Notlar |
| --- | --- | --- | --- | --- |
| 1 | Tanıtım sayfası | ✅ Geçti | ⚠️ Sorunlu | Tüm bölümler, menü linkleri, SSS aç/kapa ve açık/koyu tema çalışıyor. Mobilde "Panelden örnekler" sekmeleri sağdan taşıyor (#10). SSS butonlarında `aria-expanded` eksik. |
| 2 | Giriş yap / Ücretsiz başlayın | ✅ Geçti | ✅ Geçti | `#giris` ve `#basla` ayrı ekranlar açıyor; tarayıcı geri tuşu ana sayfaya düzgün dönüyor. |
| 3 | Yeni işletme ekleme | ✅ Geçti | ✅ Geçti | Yeni işletme adı + PIN `1234` ile 3 adımlı ilk giriş sihirbazı masaüstü ve mobilde sorunsuz tamamlanıyor. |
| 4 | Demo panel → Genel Bakış | ⚠️ Sorunlu | ⚠️ Sorunlu | Haftalık özet, sayılar ve "Olumsuzları gör" yönlendirmesi tutarlı. "İncelenen yorum" kartında elle eklenen sayısı eksik (#11), yüzde eki yanlış (#12). |
| 5 | Yorumlar | ⚠️ Sorunlu | ⚠️ Sorunlu | Duygu filtreleri ve "Yanıt öner" (Samimi/Resmi + Kopyala) düzgün çalışıyor. Yorumlar içinde arama kutusu yok (#13). |
| 6 | Yorum ekleme | ⚠️ Sorunlu | ⚠️ Sorunlu | Boş gönderimde buton kilitli, 1300+ karakterlik uzun yorum taşma/çökme yapmadan analiz ediliyor. Yalnızca olumlu emojilerden oluşan yorum (`☕😍🔥🔥`) Nötr sayılıyor (#14). |
| 7 | QR Geri Bildirim | ✅ Geçti | ✅ Geçti | QR kartı ve "Formu aç" çalışıyor; formdan gönderilen yorum "Yenile" sonrası panele ve ortalamaya anında yansıyor. |
| 8 | Rakipler | ✅ Geçti | ✅ Geçti | Google anahtarı yokken teknik hata göstermeden anlaşılır boş durum kartı çıkıyor. |
| 9 | Aksiyon Planı | ✅ Geçti | ✅ Geçti | İşaretleme/kaldırma ilerleme çubuğunu ve sekme sayacını güncelliyor; sayfa yenilenince (F5) durum korunuyor. |
| 10 | PDF rapor | ✅ Geçti | ✅ Geçti | "PDF rapor" butonu rapor başlığını (`SentiMap raporu - Moda Kahve (Demo)`) ayarlayıp yazdırma penceresini açıyor. |
| 11 | Gezgin paneli | ⚠️ Sorunlu | ⚠️ Sorunlu | Gezi Planla 4 adımlı sihirbazı, harita, durak ekleme/silme çalışıyor. API anahtarı yokken son kullanıcıya `.env` ve anahtar adı talimatı gösteriliyor (#15). |

> **Kurulum notu:** Windows + Python 3.13 ortamında `npm run setup` sırasında `psycopg2-binary==2.9.9` kaynak koddan derlenmeye çalışıp `pg_config executable not found` hatası verdi (yerel SQLite kurulumunda bu paket gerekmiyor).

---

## 2. Bulgular tablosu

| # | Nerede | Ne oldu | Beklenen | Önem | Issue |
| --- | --- | --- | --- | --- | --- |
| 1 | Tanıtım sayfası → Panelden örnekler | Mobilde (390px) sekme çubuğu sağdan taşıyor, "Rapor" sekmesi kesiliyor | 390px ekrana sığmalı veya yatay kaydırılmalı | Orta | #10 |
| 2 | Panel → Genel Bakış | "İncelenen yorum" kartında `elle eklenen + 9 QR` yazıyor, elle eklenen sayı eksik | `6 elle eklenen + 9 QR` gibi iki sayı da görünmeli | Düşük | #11 |
| 3 | Panel → Genel Bakış | Duygu skoru altında `15 yorumun %47’i olumlu` yazıyor (sabit `’i` eki) | Sayıya uygun Türkçe ek (`%47’si`) veya eksiz ifade | Düşük | #12 |
| 4 | Panel → Yorumlar | Yorumlar içinde kelime veya yazar aramak için arama kutusu yok | Metin/yazar araması yapılabilen arama kutusu olmalı | Orta | #13 |
| 5 | Panel → Yorum ekleme | Yalnızca olumlu emojilerden oluşan yorum (`☕😍🔥🔥`) Nötr sayılıyor | Olumlu emojiler Olumlu olarak sınıflandırılmalı | Düşük | #14 |
| 6 | Gezgin paneli → Mekan Keşfet & Gezi Planla | Son kullanıcıya `.env` ve `GOOGLE_PLACES_API_KEY` / `GEMINI_API_KEY` kurulum talimatı görünüyor | Geliştirici detayı olmadan sade Türkçe mesaj gösterilmeli | Düşük | #15 |
| 7 | Tüm ekranlar (metin) | "sen/siz" karışıklığı, jargon ("duygu skoru", "aksiyon"), `mekan`/`mekân` tutarsızlığı ve eski marka adı ("GezginAsistan") | Tüm sitede sade, tutarlı "siz" dili | Düşük | #9 |

### Ekran görüntüleri

- [Tanıtım sayfası mobil taşma (#10)](gorseller/tanitim-mobil-tasma.png)
- [Genel Bakış kartları (#11, #12)](gorseller/genel-bakis-kartlar.png)
- [Yorumlar ekranı (#13)](gorseller/yorumlar-arama-eksik.png)
- [Yorum ekleme / emoji analizi (#14)](gorseller/yorum-ekleme-emoji.png)
- [Gezgin paneli — Mekan Keşfet .env mesajı (#15)](gorseller/gezgin-mekan-kesfet-env.png)
- [Gezgin paneli — Gezi Planla .env mesajı (#15)](gorseller/gezgin-gezi-planla-env.png)

---

## 3. Genel izlenim

SentiMap'in temel akışları (giriş, ilk kurulum sihirbazı, yorum analizi, QR geri bildirim gönderip panelde anında görme, yanıt önerisi ve aksiyon planı kaydı) hem açık hem koyu temada kararlı ve hatasız çalışıyor. Konsol veya sunucu hatasına rastlanmaması ürünün sağlam bir temelde olduğunu gösteriyor. Gerçek bir kafe sahibinin karşısına çıkmadan önce özellikle mobilde tanıtım sayfasındaki sekme taşmasının giderilmesi, Yorumlar ekranına arama kutusu eklenmesi ve son kullanıcıya görünen `.env` / teknik ifadelerin temizlenmesi deneyimi belirgin biçimde iyileştirecektir.
