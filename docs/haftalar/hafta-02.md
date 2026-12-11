# Hafta 2 — Satışa hazır

> Güvenlik görevleri bilerek genel dille yazıldı (repo herkese açık). Ayrıntılar yöneticide; güvenlik açığı gibi bir şey görürsen GitHub'a yazma, yöneticiye özelden ilet.

**Tarih:** ____ – ____ · **PR son günü:** Gün 5 · **Toplantı:** Gün 7

**Haftanın hedefi:** Site bir kafe sahibine gösterilecek kadar **güvenli, yasal ve güven veren** hâle gelsin. Canlıya alma ve gerçek kafe denemesi bundan sonra (bkz. en alttaki yol haritası).

| Kişi | Görev | Dal | Kontrol eden |
| --- | --- | --- | --- |
| 🛠 Nuri Enes *(müsait değilse Tuana)* | API kötüye kullanım koruması | `feat/hafta-02-api-sinirlari` | Dilara |
| 📋 Dilara | Üretim ayarları + lint temizliği | `feat/hafta-02-uretim-ayarlari` | Nuri Enes *(yoksa Tuana)* |
| 🔍 Sude | Yasal metinler + hesap sistemi araştırması | `arastirma/hafta-02-yasal` | Ece |
| 🎨 Tuana | Güven veren sayfalar (yasal sayfalar, paylaşım önizlemesi, iletişim) | `feat/hafta-02-guven-sayfalari` | Sude |
| 🧪 Ece | Satış gözüyle test + güvenlik kontrolü | `test/hafta-02-satis-guvenlik` | Tuana |

**Bağımlılıklar:**
- Sude yasal metin taslaklarını **Gün 3**'e kadar PR'a koyar → Tuana sayfalara onları yerleştirir (Gün 1–3 arası sayfa iskeleti + paylaşım önizlemesiyle başlar).
- Ece'nin güvenlik kontrolü (Bölüm B), Nuri Enes ve Dilara'nın PR'ları birleşince yapılır (Gün 4–6).
- **Dosya çakışmasın diye:** Nuri Enes yalnızca `routes/` ve `services/rate_limit.py`; Dilara yalnızca `app/__init__.py`, `run.py`, `.env.example`, CI ve lint dosyaları.

---

## 🛠 Nuri Enes — API kötüye kullanım koruması

**Neden önemli:** Yapay zekâ (Gemini) ve Google Haritalar istekleri **ücretli**. Site canlıya çıkınca biri bu uçları art arda çağırırsa fatura bize gelir. 1. haftada QR formu için yazılan hız sınırı (`services/rate_limit.py`) var; aynı yaklaşım diğer uçlara da uygulanacak.

**Nerede çalışılır:** `backend/app/routes/`, `backend/app/services/rate_limit.py`, `backend/tests/`

### İstenenler
1. Yapay zekâ kullanan uçlara (gezi planı, yanıt asistanı, rakip analizi) IP başına makul bir hız sınırı. Aşılınca **429** ve Türkçe, "siz" diliyle bir mesaj.
2. Google Haritalar uçlarına (arama, yakındakiler, detay, fotoğraf) ayrı ve daha gevşek bir sınır.
3. QR sayfası oluşturma uçlarına da sınır (bir IP'den kısa sürede çok sayfa açılamasın).
4. Sınır değerleri tek yerde, sabit olarak dursun; testlerde sıfırlanabilsin.
5. Her uç için test: sınır içinde çalışıyor, sınır aşılınca 429 dönüyor.

### Claude Code'a verilecek görev
```
Mekanly reposunda (backend Flask) ücretli dış servis kullanan API uçlarına hız sınırı ekle.
Mevcut backend/app/services/rate_limit.py'deki yaklaşımı genelleştir; yeni paket ekleme.
Yalnızca backend/app/routes/ ve backend/app/services/rate_limit.py dosyalarına dokun.
Gemini kullanan uçlar sıkı, Google Places uçları daha gevşek, QR sayfası oluşturma ayrı
bir sınır alsın. Aşılınca 429 + Türkçe "siz" diliyle mesaj dön. backend/tests/ altına
her grup için test yaz. Sonunda npm test çalıştır.
```

### Bitti sayılır eğer
- [ ] Üç grup uçta da sınır var, aşılınca 429 + Türkçe mesaj
- [ ] Testler yazıldı ve `npm test` geçiyor
- [ ] Yeni paket eklenmedi, görev dışı dosyaya dokunulmadı

### Dilara'nın kontrol listesi
- [ ] Normal kullanımda (sayfayı açıp gezmek, demo) hiçbir yerde 429 çıkmıyor
- [ ] Sınır değerleri tek yerde ve anlaşılır
- [ ] CI yeşil

---

## 📋 Dilara — Üretim ayarları + lint temizliği

**Neden önemli:** Canlıya çıkmadan önce sunucunun "geliştirme modunda" kalmaması, yalnızca kendi sitemizden istek kabul etmesi ve temel güvenlik başlıklarını göndermesi lazım. Ayrıca `npm run lint` şu an 13 hata veriyor; CI lint'i kontrol etmiyor.

**Nerede çalışılır:** `backend/app/__init__.py`, `backend/run.py`, `.env.example`, `.github/workflows/ci.yml`, lint hatası olan frontend dosyaları

### Bölüm A — Üretim ayarları
1. Hata ayıklama modu **varsayılan olarak kapalı** olsun; yalnızca `.env`'de açıkça istenirse açılsın.
2. CORS: izin verilen adresler `.env`'den gelsin; tanımlı değilse yalnızca localhost adresleri.
3. İstek gövdesi için makul bir boyut sınırı (ör. 1–2 MB).
4. Temel güvenlik başlıkları (X-Content-Type-Options, X-Frame-Options / frame-ancestors, Referrer-Policy). CSP eklenecekse önce siteyi bozmadığını dene.
5. `.env.example`'a yeni ayarları açıklamasıyla ekle.

### Bölüm B — Lint
1. 13 `react-refresh/only-export-components` hatasını düzelt: bileşen dosyasından dışa aktarılan sabit/fonksiyonları ayrı bir dosyaya taşı. **Davranış değişmesin.**
2. CI'a lint adımı ekle (Frontend derlemesi işinin içine).

### Claude Code'a verilecek görev
```
Mekanly reposunda üretim ayarlarını sertleştir. Yalnızca backend/app/__init__.py,
backend/run.py, .env.example ve .github/workflows/ci.yml'e dokun (Bölüm A).
Debug varsayılan kapalı, CORS adresleri .env'den (yoksa sadece localhost), istek boyutu
sınırı, temel güvenlik başlıkları. Testlerini backend/tests/ altına yaz.
Ayrı bir committe: npm --prefix frontend run lint hatalarını davranışı değiştirmeden
düzelt (sabitleri ayrı dosyalara taşı) ve CI'a lint adımı ekle. Yeni paket ekleme.
Sonunda npm test, npm run build ve lint çalıştır.
```

### Bitti sayılır eğer
- [ ] `npm test`, `npm run build`, `npm --prefix frontend run lint` üçü de hatasız
- [ ] CI lint'i de kontrol ediyor
- [ ] `npm run dev` ile site eskisi gibi açılıyor (localhost'tan istekler çalışıyor)
- [ ] Açık + koyu, telefon genişliğinde görünüm değişmedi (ekran görüntüsü)

### Nuri Enes'in kontrol listesi
- [ ] `.env`'de hiçbir şey yokken debug kapalı
- [ ] Lint için taşınan kodun davranışı aynı (panelde birkaç ekranı gez)

---

## 🔍 Sude — Yasal metinler + hesap sistemi araştırması

**Neden önemli:** Kafe sahibi ve QR formunu dolduran müşteri **kişisel veri** paylaşıyor (ad, yorum). Satıştan önce KVKK aydınlatma metni, gizlilik politikası ve kullanım koşulları olmadan güven vermeyiz; Google API başvurusu için de gizlilik politikası şart.

**Nerede çalışılır:** `docs/yasal/` (yeni klasör) ve `docs/arastirma/`

### Bölüm A — Yasal metin taslakları (Gün 3'e kadar)
1. **KVKK aydınlatma metni** — iki ayrı bölüm: (a) işletme sahipleri, (b) QR formuyla yorum bırakan müşteriler.
2. **Gizlilik politikası** — hangi veriyi topluyoruz, nerede saklıyoruz (şu an tarayıcı + sunucu), ne kadar süre, kimlerle paylaşıyoruz (Google, Gemini).
3. **Kullanım koşulları** — erken erişim, ücretsiz dönem, sorumluluk sınırları.
4. **Çerez / yerel depolama** bilgisi (sitede çerez değil tarayıcı depolaması kullanılıyor).
5. Her metnin en üstüne: *"Taslaktır, yayından önce hukuk uzmanı kontrolü gerekir."*

### Bölüm B — Hesap sistemi araştırması (3. hafta için)
Şu an "giriş" yalnızca işletme adıyla yapılıyor, şifre yok ve veriler tarayıcıda. 3. haftada gerçek hesaplara geçeceğiz. Karşılaştır: e-posta + şifre / e-postaya giriş bağlantısı / Google ile giriş. Her biri için: kullanıcı için kolaylık, güvenlik, KVKK açısından ne gerekir, ücretsiz mi, Flask'ta nasıl yapılır.

### Yapay zekâya verilecek görev
```
Türkiye'de kafe ve restoranlara yorum analizi sunan bir web yazılımı (Mekanly) için
KVKK aydınlatma metni, gizlilik politikası ve kullanım koşulları TASLAĞI hazırla.
Toplanan veriler: işletme adı/şehir, elle yapıştırılan Google yorumları, QR formundan
müşteri puanı + yorumu + isteğe bağlı ad. Üçüncü taraflar: Google Places API, Google
Gemini. Sade Türkçe, "siz" dili. Her metnin başına "Taslaktır, hukuk uzmanı kontrolü
gerekir" yaz. Dayandığın her kural için resmi kaynak linki ver (KVKK Kurumu, mevzuat.gov.tr).
Emin olmadığın yere "doğrulanamadı" yaz.
```

### Bitti sayılır eğer
- [ ] `docs/yasal/` altında 4 metin, her birinde "taslak" uyarısı ve kaynaklar
- [ ] Hesap sistemi raporunda karşılaştırma tablosu + öneri + "yöneticinin karar vermesi gerekenler"

### Ece'nin kontrol listesi
- [ ] Metinler sade, "siz" diliyle, jargonsuz
- [ ] Sitede gerçekten olmayan bir özellikten bahsedilmiyor

---

## 🎨 Tuana — Güven veren sayfalar

**Neden önemli:** Bir kafe sahibi siteye ilk girdiğinde "bu kim, güvenilir mi, kime ulaşırım" sorularına cevap bulmalı. Link WhatsApp'ta paylaşıldığında da düzgün bir önizleme çıkmalı.

**Nerede çalışılır:** `frontend/src/views/landing/Landing.jsx`, `frontend/src/views/feedback/FeedbackPage.jsx`, yeni `frontend/src/views/legal/` klasörü, `frontend/index.html`, `frontend/public/`

### İstenenler
1. **Yasal sayfalar:** `#gizlilik`, `#kvkk`, `#kosullar` adresleri, Sude'nin metinleriyle (Gün 3'e kadar yer tutucu metinle başla). Okunaklı, mobilde düzgün.
2. **Alt bilgi (footer):** bu üç sayfaya link + iletişim e-postası (adresi yönetici verecek).
3. **QR formu:** gönder düğmesinin altına tek satırlık KVKK notu + aydınlatma metnine link.
4. **Paylaşım önizlemesi:** Open Graph ve Twitter etiketleri (başlık, açıklama, 1200×630 görsel). Link WhatsApp/Instagram'da paylaşılınca logo ve başlık görünsün.

### Claude Code'a verilecek görev
```
Mekanly reposunda (React + Vite) yasal sayfalar ekle: #gizlilik, #kvkk, #kosullar.
Metinleri docs/yasal/ altındaki markdown dosyalarından al (yoksa yer tutucu).
Önce frontend/src/ui/ui.jsx'teki ortak bileşenlere bak, renkleri index.css değişkenlerinden al.
Tanıtım sayfası alt bilgisine bu sayfaların linklerini ekle. QR formunda (FeedbackPage.jsx)
gönder düğmesinin altına kısa KVKK notu + link koy. index.html'e Open Graph ve Twitter
paylaşım etiketlerini ekle. Yeni paket ekleme. Açık + koyu modda ve 390px'te kontrol et.
```

### Bitti sayılır eğer
- [ ] Üç sayfa açılıyor, alt bilgiden ve QR formundan ulaşılıyor
- [ ] Paylaşım önizlemesi var (bir önizleme aracında denenip ekran görüntüsü eklendi)
- [ ] Açık + koyu, masaüstü + telefon ekran görüntüleri PR'da
- [ ] `npm run build` geçiyor

### Sude'nin kontrol listesi
- [ ] Sayfalardaki metin `docs/yasal/` ile aynı
- [ ] QR formundaki not kısa ve anlaşılır

---

## 🧪 Ece — Satış gözüyle test + güvenlik kontrolü

**Neden önemli:** 1. haftada hataları bulduk. Bu hafta soru farklı: *"Bir kafe sahibi bu siteyi görünce kullanmak ister mi, bir şey onu durdurur mu?"*

**Nerede çalışılır:** sadece `docs/testler/`
**Teslim:** `docs/testler/hafta-02-satis-guvenlik.md`

### Bölüm A — Satış gözüyle test (Gün 1–3)
Kendini bir kafe sahibi yerine koy. Telefonda ve bilgisayarda:
1. Tanıtım sayfasını ilk kez görüyormuş gibi oku. 10 saniyede ne yaptığımız anlaşılıyor mu?
2. "Ücretsiz başlayın" → işletme ekle → yorum yapıştır → analiz. Nerede takıldın, neyi anlamadın?
3. Demoyu incele. Neyi görünce "bunu isterim" dedin, neyi görünce "gerek yok" dedin?
4. Güven: kimin yaptığı, iletişim, gizlilik bilgisi bulunuyor mu?
5. Her bulguyu **satışı engelliyor / zorlaştırıyor / küçük** diye işaretle.

### Bölüm B — Güvenlik kontrolü (Gün 4–6, Nuri Enes ve Dilara'nın PR'ları birleşince)
**Yalnızca kendi bilgisayarında, localhost'ta.** Kontrol listesi:
1. Yapay zekâ ve harita özelliklerini art arda çok hızlı kullanınca bir noktada "çok fazla istek" mesajı çıkıyor mu?
2. QR formu: art arda gönderimde sınır çalışıyor mu (1. haftadan)?
3. Tarayıcı geliştirici araçlarında (Ağ sekmesi) yanıtlarda güvenlik başlıkları görünüyor mu?
4. Normal kullanımda (gezinme, demo) hiçbir yerde gereksiz hata çıkıyor mu?

Bulguları raporda **genel dille** yaz (hangi ekran, ne oldu). Güvenlik açığı gibi görünen bir şey bulursan **GitHub'a yazma**, yöneticiye özelden ilet.

### Bitti sayılır eğer
- [ ] Bölüm A'da en az 10 bulgu, önem derecesiyle; ekran görüntüleri
- [ ] Bölüm B kontrol listesi işaretlendi
- [ ] Satışı engelleyen her bulgu için ayrı issue açıldı (hata şablonuyla)

### Tuana'nın kontrol listesi
- [ ] Bulgular tekrar edilebilir şekilde yazılmış
- [ ] Raporda hassas güvenlik ayrıntısı yok

---

## 👤 Yönetici (Aykuutt)

- [ ] Google Cloud **fatura adresi** kontrolü (Sude'nin `docs/arastirma/places-yorum-sorunu.md` listesi)
- [ ] İletişim **e-posta adresi** ve **WhatsApp numarası** kararı → Tuana'ya ve `.env`'e
- [ ] Nuri Enes'e müsaitlik sorusu (değilse görevi Tuana'ya devret)
- [ ] Takılı Cloud Build tetikleyicisi: canlıya alma haftasına kadar kapat
- [ ] Hafta sonu: Sude'nin hesap sistemi raporuna göre 3. hafta kararı

---

## Yol haritası (sonraki haftalar)

| Hafta | Hedef | Neden bu sırayla |
| --- | --- | --- |
| **2** (bu hafta) | Güvenlik sertleştirme, yasal metinler, güven veren sayfalar, satış testi | Canlıya çıkınca ilk açılan şey bunlar olmalı |
| **3** | **Gerçek hesaplar + verilerin sunucuda saklanması** (yorumlar, QR anahtarı, yapılacaklar) | Şu an kafe sahibi başka cihazdan girince verisini göremez. Satmanın ön koşulu |
| **4** | **Canlıya alma** (alan adı, sunucu, gerçek QR adresleri) + **Burdur'da pilot kafe** | QR'lar ancak canlı adreste çalışır; pilot için gerçek kullanıcı gerekir |
