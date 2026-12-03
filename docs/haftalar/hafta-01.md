# Hafta 1 — Sağlam temel

**Tarih:** ____ – ____ (yönetici doldurur) · **PR son günü:** Gün 5 · **Toplantı:** Gün 7

**Haftanın hedefi:** Otomatik kontrol kurulsun, sitenin metinleri temizlensin, QR formu spam'e karşı korunsun ve iki kritik soru cevaplansın: *Google yorumlarına resmi yoldan nasıl erişiriz?* ve *"SentiMap" adını kullanabilir miyiz?*

> İlk hafta: önce [Çalışma Rehberi](../CALISMA-REHBERI.md)'ni oku ve **Kurulum** bölümünü yap. Takılırsan Dilara'ya yaz — kurulum rehberini o test ediyor.

| Kişi | Görev | Dal | Kontrol eden |
| --- | --- | --- | --- |
| 🔍 Sude | Google İşletme Profili API + isim kontrolü | `arastirma/hafta-01-google-api` | Ece |
| 🧪 Ece | Baştan sona kullanım testi | `test/hafta-01-kullanim-testi` | Nuri Enes |
| 🛠 Nuri Enes | QR formuna spam koruması | `feat/hafta-01-qr-spam` | Tuana |
| 🎨 Tuana | Metin temizliği | `feat/hafta-01-metin-temizligi` | Sude |
| 📋 Dilara | Otomatik kontrol (GitHub Actions) + kurulum testi | `docs/hafta-01-ci` | Yönetici |

**Bu haftanın bağımlılığı:** Ece **Gün 3**'te "metin sorunları" issue'sunu açar → Tuana Gün 3'ten itibaren onu da kullanır. Tuana Gün 1–3'te kendi bulduklarıyla başlar.

---

## 🔍 Sude — Google İşletme Profili API ve isim kontrolü

**Neden önemli:** Google bir işletmenin yorumlarından herkese açık yoldan en fazla 5 tanesini veriyor. Tüm yorumları almanın resmi yolu *Google Business Profile API*. Ürünün geleceği buna bağlı. İsim de para harcamadan (alan adı, logo baskısı) önce netleşmeli.

**Nerede çalışılır:** sadece `docs/arastirma/`
**Teslim:** `docs/arastirma/hafta-01-google-api.md` ve `docs/arastirma/hafta-01-isim-kontrolu.md` (formatı: [araştırma README](../arastirma/README.md))

### Bölüm A — Google İşletme Profili API
Cevaplanacak sorular:
1. API ile neler yapılabiliyor? (yorumları listeleme, yorumlara yanıt verme, puan bilgisi…)
2. Erişim nasıl alınıyor? Başvuru formu, şartlar, onay süresi. Başvuruyu kim yapmalı — biz mi (yazılım şirketi olarak), işletme sahibi mi?
3. İşletme sahibi bize nasıl yetki verir? (Google hesabıyla "bağlan" akışı)
4. Ücretli mi? Kota/limit var mı?
5. Başvuru için bizde eksik olan ne? (web sitesi, gizlilik politikası, şirket, alan adı…)
6. Benzer araçlar (yorum yönetimi yazılımları) bu API'yi nasıl kullanıyor?

### Bölüm B — İsim kontrolü (hiçbir şey satın alınmaz!)
1. **TÜRKPATENT** marka araştırması (<https://www.turkpatent.gov.tr>): "SentiMap" veya çok benzeri tescilli mi? Özellikle yazılım/hizmet sınıfları (9, 35, 42).
2. Aynı ya da çok benzer isimde ürün/şirket var mı (Türkiye ve dünya)?
3. Alan adları boşta mı: `sentimap.com`, `sentimap.com.tr`, `sentimap.app` — **sadece bak, satın alma.**
4. Instagram / LinkedIn / X'te `sentimap` kullanıcı adı boşta mı?
5. Sorun çıkarsa: 3–5 alternatif isim önerisi (her biri için aynı kontroller kısaca).

### Yapay zekâya verilecek görev
```
Google Business Profile API hakkında araştırma yapıyorum. Kafe ve restoranlara müşteri yorumu
analizi sunan bir yazılım (SentiMap) için şu soruları cevapla: (1) API ile yorumlar listelenebiliyor
ve yanıtlanabiliyor mu, hangi uçlarla; (2) API erişimi nasıl alınıyor, başvuru şartları ve süresi;
(3) yazılım sağlayıcı olarak birden çok işletmenin yorumlarına erişmek için işletme sahibinden nasıl
yetki alınır (OAuth); (4) ücret ve kotalar; (5) başvuru için gereken belgeler/web sitesi/gizlilik
politikası. HER bilgi için resmi Google dokümantasyon linki ver. Emin olmadığın yere "doğrulanamadı"
yaz, tahmin etme. Türkçe yaz.
```

### Bitti sayılır eğer
- [ ] İki rapor da en üstte 5 satırlık özet + "yöneticinin karar vermesi gerekenler" içeriyor
- [ ] Her bilginin yanında kaynak linki var; çoğu resmi Google sayfası
- [ ] Başvuru için **adım adım yapılacaklar listesi** hazır (başvuruyu yönetici yapacak)
- [ ] İsim kontrolünde TÜRKPATENT sonucu ekran görüntüsüyle var

### Ece'nin kontrol listesi
- [ ] En az 3 linki açtım, bilgiyi gerçekten doğruluyor
- [ ] Özeti okuyunca ne yapılacağı anlaşılıyor
- [ ] "Doğrulanamadı" denen yerler ayrı yazılmış

---

## 🧪 Ece — Baştan sona kullanım testi

**Neden önemli:** Kafeci siteyi ilk açtığında karşılaşacağı her pürüzü biz önce görmeliyiz.

**Nerede çalışılır:** `docs/testler/` + GitHub Issues
**Teslim:**
1. **Gün 3:** "Hafta 1 – Metin sorunları listesi" başlıklı **tek bir issue** (Tuana'ya atanır): yanlış, garip, anlaşılmayan, tutarsız ("sen"/"siz") her cümle — nerede olduğu + önerilen yeni hali.
2. **Gün 5:** `docs/testler/hafta-01-kullanim-testi.md` raporu (PR ile) + her hata için ayrı issue (formatı: [test README](../testler/README.md)).

### Test edilecekler (her birini bilgisayar **ve** telefon görünümünde yap)
Telefon görünümü: Chrome'da `F12` → `Ctrl+Shift+M` → iPhone 12 seç.

| # | Ekran | Neye bak |
| --- | --- | --- |
| 1 | Tanıtım sayfası | Tüm bölümler, menü linkleri, SSS açılıp kapanıyor mu, açık/koyu tema |
| 2 | "Giriş yap" ve "Ücretsiz başlayın" | İkisi farklı ekran açıyor mu, geri tuşu çalışıyor mu |
| 3 | Yeni işletme ekleme | İşletme adı yaz → PIN 1234 → ilk giriş sihirbazı (3 adım) |
| 4 | Demo panel → Genel Bakış | Haftalık özet, sayılar mantıklı mı, "Olumsuzları gör" |
| 5 | Yorumlar | Filtreler, arama, **Yanıt öner** (samimi/resmi) |
| 6 | Yorum ekleme | Yorum yapıştırma ekranı; boş, çok uzun, emoji'li metin |
| 7 | QR Geri Bildirim | QR oluştur, **formu aç**, form gönder, yorum panele düşüyor mu |
| 8 | Rakipler | Google anahtarı yokken ne yazıyor, anlaşılır mı |
| 9 | Aksiyon Planı | İşaretle/kaldır, sayfayı yenileyince kalıyor mu |
| 10 | PDF rapor | Yazdırma penceresi açılıyor mu, rapor düzgün mü |
| 11 | Gezgin paneli | Gezi planı ve mekan keşfi temel akışı |

### Yapay zekâya verilecek görev
```
Bir web uygulamasını kullanıcı gözüyle test edeceğim: kafe ve restoranlar için müşteri yorumu analiz
paneli (tanıtım sayfası, giriş, işletme paneli: genel bakış, yorumlar, QR geri bildirim, rakipler,
aksiyon planı, PDF rapor). Bana her ekran için kontrol edilecek maddeleri çıkar: yazım ve anlatım
sorunları, tutarlılık ("siz" dili), boş/çok uzun/hatalı girdiler, mobil görünüm, koyu mod, geri tuşu,
sayfa yenileme. Madde madde, Türkçe yaz.
```
> Listeyi yapay zekâ hazırlar, **denemeleri sen yaparsın.**

### Bitti sayılır eğer
- [ ] Metin sorunları issue'su **Gün 3**'te açık ve Tuana'ya atanmış
- [ ] 11 ekranın hepsi hem bilgisayar hem telefon görünümünde denenmiş
- [ ] Her hata için ekran görüntülü issue var, raporda tablo halinde
- [ ] Güvenlik açığı bulunduysa issue'ya değil, yöneticiye özelden yazılmış

### Nuri Enes'in kontrol listesi
- [ ] Rastgele 3 hatayı kendim denedim, tekrar ediyor
- [ ] Issue'larda "nasıl tekrar edilir" adımları net

---

## 🛠 Nuri Enes — QR formuna spam koruması

**Neden önemli:** Şu an biri QR formuna art arda yüzlerce sahte yorum gönderebilir; kafenin analizi bozulur. Formda bir bot tuzağı (görünmeyen alan) var ama **hız sınırı yok**.

**Nerede çalışılır (yalnızca bunlar):**
- `backend/app/routes/feedback.py` → `feedback_submit` (POST `/api/feedback/pages/<code>/entries`)
- yeni dosya: `backend/app/services/rate_limit.py`
- `backend/tests/test_feedback.py`

> `frontend/` klasörüne **dokunma** — bu hafta Tuana orada. Form, sunucunun döndürdüğü `message` metnini zaten ekranda gösteriyor.

### İstenenler
1. **Kişi başı sınır:** Aynı IP'den aynı QR sayfasına **10 dakikada en fazla 3** yorum.
2. **Sayfa başı sınır:** Bir QR sayfasına **1 saatte en fazla 60** yorum (kalabalık kafe + saldırı dengesi).
3. Sınır aşılınca **HTTP 429** ve şu mesaj:
   `{"status": "error", "message": "Çok kısa sürede çok fazla yorum gönderildi. Lütfen birkaç dakika sonra tekrar deneyin."}`
4. **IP adresi veritabanına KAYDEDİLMEZ** (kişisel veri). Sayaçlar bellekte tutulur.
5. Süreleri ve sınırları dosyanın başında sabit olarak tanımla (sonra kolay değiştirelim).
6. **Testler** (`test_feedback.py`): 3 yorum geçer, 4. yorum 429 alır; başka IP etkilenmez; süre dolunca tekrar gönderilebilir (zamanı testte taklit et, gerçekten bekleme).

### Claude Code'a verilecek görev
```
SentiMap reposunda QR geri bildirim formuna hız sınırı ekle. Yalnızca
backend/app/routes/feedback.py (feedback_submit), yeni backend/app/services/rate_limit.py ve
backend/tests/test_feedback.py dosyalarına dokun; frontend'e dokunma.
Kurallar: aynı IP + aynı sayfa için 10 dakikada en fazla 3 gönderim; bir sayfaya 1 saatte en fazla
60 gönderim; aşılırsa HTTP 429 ve {"status":"error","message":"Çok kısa sürede çok fazla yorum
gönderildi. Lütfen birkaç dakika sonra tekrar deneyin."}. IP adresini veritabanına kaydetme,
sayaçlar bellekte kayan pencereyle tutulsun ve eski kayıtlar temizlensin. Sınırlar dosya başında
sabit olsun. Testler: 4. gönderim 429 alır, farklı IP etkilenmez, süre geçince (zaman taklit
edilerek) tekrar gönderilebilir. Sonunda proje kökünde `npm test` çalıştır ve geçtiğini göster.
```

### Bitti sayılır eğer
- [ ] `npm test` geçiyor, yeni testler dahil
- [ ] Elle denendi: QR formundan art arda 4 yorum → 4.'sü ekranda Türkçe uyarı veriyor
- [ ] IP hiçbir yere (veritabanı, log) yazılmıyor
- [ ] PR açıklamasında bilinen sınırlama yazıyor: "sayaçlar bellekte; sunucu yeniden başlarsa sıfırlanır, birden çok sunucu süreci varsa her biri ayrı sayar"

### Tuana'nın kontrol listesi
- [ ] Kodu okudum, ne yaptığı anlaşılıyor
- [ ] `npm test` benim bilgisayarımda da geçti
- [ ] Formdan 4 yorum gönderip uyarıyı gördüm

---

## 🎨 Tuana — Metin temizliği

**Neden önemli:** Kafeci siteyi açtığı an fark ettiği şey metinler. Garip bir cümle, "sen/siz" karışıklığı ya da teknik bir terim güveni düşürür.

**Nerede çalışılır (yalnızca bunlar):**
- `frontend/src/views/landing/Landing.jsx`
- `frontend/src/views/AuthView.jsx`
- `frontend/src/views/BusinessDashboard.jsx`
- `frontend/src/views/business/*.jsx`
- `frontend/src/views/feedback/FeedbackPage.jsx`
- `frontend/src/views/customer/**`

> `backend/` klasörüne **dokunma** — bu hafta Nuri Enes orada. **Sadece metinleri** değiştir; düzen, renk, işlev değişmesin.
> **"Demo PIN: 1234" yazısına dokunma** — gerçek hesap sistemi gelene kadar giriş için gerekli.

### Kurallar
1. **Her yerde "siz" dili** ("Yorumlarınızı ekleyin", "ekle" değil).
2. **Jargon yok:** Kafeci anlamalı. Örn. "duygu skoru" yerine "müşteri memnuniyeti" düşünülebilir — ama **aynı kavram her yerde aynı adla** geçmeli (bir yerde değiştirdiysen hepsinde değiştir).
3. **Hata mesajları:** Ne oldu + ne yapmalı. "Hata oluştu" ❌ → "Yorumlar yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin." ✅
4. **Butonlar fiille başlar ve kısa olur:** "Yorumları ekle", "QR kodunu indir".
5. Yazım: Türkçe karakterler, büyük/küçük harf tutarlılığı, noktalama.

### Yapay zekâya verilecek görev (Claude Code)
```
SentiMap reposunda arayüz metinlerini temizle. Yalnızca şu dosyalara dokun:
frontend/src/views/landing/Landing.jsx, frontend/src/views/AuthView.jsx,
frontend/src/views/BusinessDashboard.jsx, frontend/src/views/business/*.jsx,
frontend/src/views/feedback/FeedbackPage.jsx, frontend/src/views/customer/**.
SADECE kullanıcıya görünen Türkçe metinleri değiştir; kod yapısını, sınıfları, işlevi değiştirme.
Kurallar: her yerde "siz" dili; kafe sahibinin anlamayacağı teknik terimleri sadeleştir ama aynı
kavramı her yerde aynı adla kullan; hata mesajları "ne oldu + ne yapmalı" şeklinde olsun; butonlar
kısa ve fiille başlasın; yazım ve noktalama düzgün olsun. "Demo PIN: 1234" ipucuna dokunma.
Önce değiştirmeyi önerdiğin metinleri "eski → yeni" tablosu olarak göster, onayımdan sonra uygula.
Sonunda frontend'de `npm run build` çalıştır.
```

### Bitti sayılır eğer
- [ ] Ece'nin metin sorunları issue'sundaki maddeler ya düzeltildi ya da neden düzeltilmediği yazıldı
- [ ] PR açıklamasında **"eski → yeni" tablosu** var (en önemli 15–20 değişiklik)
- [ ] `npm run build` geçiyor
- [ ] Değişen ekranların **önce/sonra ekran görüntüleri** PR'da (en az 4 tane, biri telefon görünümü)
- [ ] Görünüm ve işlev bozulmadı (açık + koyu mod, telefon görünümü)

### Sude'nin kontrol listesi
- [ ] Değişen ekranları gezdim, metinler bir kafe sahibine anlaşılır
- [ ] Aynı kavram her yerde aynı adla geçiyor
- [ ] Telefon görünümünde uzayan metin taşma yapmıyor

---

## 📋 Dilara — Otomatik kontrol (GitHub Actions) + kurulum testi

**Neden önemli:** Her PR açıldığında testler ve derleme **kendiliğinden** çalışırsa bozuk kod `main`'e giremez. Herkese açık repolarda ücretsiz.

**Nerede çalışılır:**
- yeni dosya: `.github/workflows/ci.yml`
- `docs/CALISMA-REHBERI.md` → sadece **4. Kurulum** bölümü (kurulum testinde bulduğun düzeltmeler)

### Bölüm A — CI (otomatik kontrol)
Her **pull request**'te ve `main`'e her birleşmede iki iş paralel çalışsın:

| İş | Adımlar |
| --- | --- |
| **Backend testleri** | Python 3.11 kur → `pip install -r backend/requirements.txt` → `backend` klasöründe `python -m unittest discover -s tests -t .` |
| **Frontend derlemesi** | Node 20 kur → `frontend` klasöründe `npm ci` → `npm run build` |

- Lint (`npm run lint`) **şimdilik eklenmeyecek**: projede düzeltilmemiş 2 eski lint hatası var, CI'ı boşuna kırmızı yapar. Sonraki haftaya not et.
- Testler `.env` olmadan da çalışmalı — anahtar **gerekmez**, CI'a anahtar ekleme.

### Bölüm B — Kurulum testi
Projeyi **sıfırdan** (yeni bir klasöre) [rehberin 4. bölümündeki](../CALISMA-REHBERI.md#4-kurulum-bir-kez) adımlarla kur. Takıldığın her yeri not al ve rehberi düzelt (örn. eksik adım, Windows'a özel not, hata mesajı + çözümü).

### Claude Code'a verilecek görev
```
SentiMap reposuna GitHub Actions ile CI ekle: .github/workflows/ci.yml. pull_request ve main'e push
olaylarında çalışsın. İki paralel iş: (1) "Backend testleri": ubuntu-latest, Python 3.11,
pip cache, `pip install -r backend/requirements.txt`, backend klasöründe
`python -m unittest discover -s tests -t .`; (2) "Frontend derlemesi": Node 20, npm cache
(frontend/package-lock.json), frontend klasöründe `npm ci` ve `npm run build`. Lint ekleme.
API anahtarı veya secret kullanma. Başka dosyaya dokunma. Dosyayı açıklayan kısa Türkçe yorumlar ekle.
```

### Bitti sayılır eğer
- [ ] PR'ında **iki yeşil tik** görünüyor (Backend testleri ✅, Frontend derlemesi ✅)
- [ ] Bilerek bozulmuş bir testle denendi → kırmızı oluyor (sonra geri alındı); PR açıklamasında ekran görüntüsü
- [ ] Rehberin kurulum bölümü, sıfırdan kurulumda takıldığın yerlere göre güncellendi
- [ ] Birleştikten sonra yönetici, bu iki kontrolü `main` kilidine "zorunlu" olarak ekleyecek (not düş)

### Yöneticinin kontrol listesi
- [ ] CI başka PR'larda da otomatik çalışıyor
- [ ] Kurulum bölümü yeni gelen biri için anlaşılır

---

## Hafta sonu (Gün 7) — toplantı gündemi
1. Herkes 2 dakika: ne yaptı, ne öğrendi (ekran paylaşarak)
2. Sude'nin özeti → **yöneticinin kararları:** Google API başvurusu yapılacak mı? İsim kalıyor mu?
3. Ece'nin açık kalan hataları → hangileri 2. haftaya?
4. Onaylı PR'ların birleştirilmesi
5. Dilara notları `docs/toplantilar/hafta-01.md`'ye yazar
