# Hafta 1 — Google İşletme Profili (Business Profile) API araştırması

**Hazırlayan:** Sude Çukurtaş · **Kontrol:** Ece Aktürk · **Tarih:** 04.12.2026 · Issue: #2

## Özet (5 satır)

1. Google'ın herkese açık Places API'si bir işletme için **en fazla 5 yorum** veriyor. Tüm yorumlar için resmi yol **Business Profile API**: yorumları listeleme, okuma ve **yanıt verme** destekleniyor.
2. API **herkese açık değil**. Başvuru formuyla izin isteniyor. Google'ın yazdığına göre inceleme **14 gün içinde** tamamlanıyor.
3. Başvuranın **60 günden uzun süredir doğrulanmış bir İşletme Profili** ve **işletmeyi temsil eden bir web sitesi** olması şart. Bu ikisi şu an bizde eksik.
4. İşletme sahibi bize Google hesabıyla (OAuth, `business.manage` izni) yetki veriyor. Biz yalnızca **yetki aldığımız işletmelerin** yorumlarını görebiliyoruz.
5. ⚠️ **En kritik bulgu:** Google'ın politikasına göre API'den gelen içerik **en fazla 30 gün saklanabiliyor** ve **"hiçbir şekilde işlenemiyor veya birleştirilemiyor (aggregate)"**. SentiMap'in yorumları analiz etme modeliyle bu kuralın nasıl bağdaşacağı netleştirilmeli.

## Yöneticinin karar vermesi gerekenler

- [ ] **Başvuruyu kim, hangi hesapla yapacak?** Başvuru e-postası, bir İşletme Profili'nde sahip/yönetici olarak kayıtlı olmalı. Elimizde 60 gündür doğrulanmış bir profil var mı? (Pilot kafe mi, kendi şirket profilimiz mi?)
- [ ] **Web sitesi + gizlilik politikası:** Başvurudan önce yayına alınacak mı? Hangi alan adında? (İsim kararına bağlı, bkz. `hafta-01-isim-kontrolu.md`.)
- [ ] **30 gün / birleştirme kuralı:** Analiz sonuçlarını nasıl saklayacağımıza bir hukukçuyla ya da Google desteğiyle birlikte karar verilmeli. Yorum metnini 30 günden fazla tutmamak gibi bir yol düşünülebilir.
- [ ] **Ara çözüm:** Onay gelene kadar mevcut yöntem (yorum yapıştırma + QR geri bildirim) yeterli mi?

---

## Bulgular

### 1. API ile neler yapılabiliyor?

| İşlem | Uç (endpoint) | Kaynak |
| --- | --- | --- |
| Bir şubenin yorumlarını listeleme (sayfalı, ortalama puan ve toplam yorum sayısıyla) | `GET https://mybusiness.googleapis.com/v4/accounts/{accountId}/locations/{locationId}/reviews` | [reviews.list](https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/list) |
| Tek bir yorumu okuma | `GET …/reviews/{reviewId}` | [Work with review data](https://developers.google.com/my-business/content/review-data) |
| Birden çok şubenin yorumunu tek istekte alma | `POST …/accounts/{accountId}/locations:batchGetReviews` | [Work with review data](https://developers.google.com/my-business/content/review-data) |
| Yoruma yanıt yazma veya yanıtı güncelleme | `PUT …/reviews/{reviewId}/reply` | [reviews.updateReply](https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/updateReply) |
| Yanıtı silme | `DELETE …/reviews/{reviewId}/reply` | [Work with review data](https://developers.google.com/my-business/content/review-data) |

- Liste yanıtında `averageRating` (ortalama puan) ve `totalReviewCount` (toplam yorum sayısı) alanları da geliyor. ([reviews.list](https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/list))
- Bu işlemler yalnızca **doğrulanmış (verified)** işletme konumlarında çalışıyor. ([reviews.list](https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/list))
- Karşılaştırma için: Herkese açık **Places API** en fazla 5 yorum döndürüyor. Bu yüzden rakip analizinde de 5 yorum sınırı sürecek. ([Place Reviews — Google Maps JS](https://developers.google.com/maps/documentation/javascript/place-reviews))

### 2. Erişim nasıl alınıyor?

- API'ler herkese açık değil: *"GBP APIs aren't open to the public."* Yasal bir iş gerekçesi gösteren kişi veya şirketler onay alabiliyor. ([FAQ](https://developers.google.com/my-business/content/faq))
- Önkoşullar ([Prerequisites](https://developers.google.com/my-business/content/prereqs)):
  - Bir Google hesabı ve bir **Google Cloud projesi**
  - *"Manage a Google Business Profile that is verified and active for 60+ days"* → En az 60 gündür doğrulanmış ve aktif bir İşletme Profili yönetmek
  - *"Have a website representing the business listed on the GBP"* → Profildeki işletmeyi temsil eden bir web sitesi
  - Önerilen: bir GBP **Organization (kuruluş) hesabı**
- Başvuru: "GBP API contact form" üzerinden **"Application for Basic API Access"** seçiliyor. Formda Cloud **Proje Numarası** isteniyor. Kullanılan e-posta, işletme profilinde sahip veya yönetici olarak kayıtlı olmalı. ([Prerequisites](https://developers.google.com/my-business/content/prereqs))
- Süre: *"Requests are reviewed within 14 days."* ([FAQ](https://developers.google.com/my-business/content/faq))
- Onaylanıp onaylanmadığı şöyle anlaşılıyor: Cloud Console'daki kota **0 QPM** ise proje onaylanmamış, **300 QPM** ise onaylanmış. ([Prerequisites](https://developers.google.com/my-business/content/prereqs))
- **Başvuruyu kim yapmalı?** Yazılım sağlayıcıların ("3P partner") **ajans türünde bir Organization hesabı** açması öneriliyor. İşletmelerin profiline **sahip olarak değil, yönetici (manager) olarak** eklenmemiz tavsiye ediliyor. ([FAQ](https://developers.google.com/my-business/content/faq)) → Başvuruyu **biz (SentiMap)** yapıyoruz. İşletme sahibi yalnızca bize yetki veriyor.

### 3. İşletme sahibi bize nasıl yetki verir?

- Google hesabıyla OAuth 2.0 "bağlan" akışı kullanılıyor. Gereken izin (scope): `https://www.googleapis.com/auth/business.manage` ([reviews.updateReply — Authorization scopes](https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/updateReply))
- Onay almış olsak bile, yalnızca erişimimiz olan profillerin verisini görebiliyoruz: *"you can't query a Google Business Profile data unless you have access to that particular Google Business Profile."* ([FAQ](https://developers.google.com/my-business/content/faq))
- İşletme adına yorum yanıtlamadan önce işletmeden **yetki alınmalı**. Otomatik yanıt göndermek için kullanıcının **önceden ve açıkça onay vermesi** gerekiyor. ([Policies](https://developers.google.com/my-business/content/policies)) → Bizim "Yanıt öner" özelliğimiz uygun, çünkü yanıtı kafeci onaylayıp gönderiyor.

### 4. Ücret ve kotalar

- **Ücret:** İncelediğim resmi sayfaların hiçbirinde ücret bilgisi yok (bkz. "Emin olunamayanlar").
- Varsayılan kota: Business Profile API'lerinin her biri için **dakikada 300 istek (QPM)**. Aşılırsa `429 Too Many Requests` dönüyor. ([Usage limits](https://developers.google.com/my-business/content/limits))
- Profil düzenleme sınırı: Her profil için dakikada 10 düzenleme. Bu sınır artırılamıyor. ([Usage limits](https://developers.google.com/my-business/content/limits))
- Kota artışı form üzerinden isteniyor. Mevcut kotanın yeterince kullanılmadığı durumda reddediliyor. ([Usage limits](https://developers.google.com/my-business/content/limits))

### 5. Başvuru için bizde eksik olanlar

| Gereken | Durum | Kaynak |
| --- | --- | --- |
| Google Cloud projesi | Kolay, ücretsiz açılabilir | [Basic setup](https://developers.google.com/my-business/content/basic-setup) |
| 60+ gündür doğrulanmış bir İşletme Profili | ❓ Yok gibi görünüyor, yöneticiye sorulacak | [Prerequisites](https://developers.google.com/my-business/content/prereqs) |
| İşletmeyi temsil eden web sitesi | ❌ Yok (alan adı isim kararına bağlı) | [Prerequisites](https://developers.google.com/my-business/content/prereqs) |
| Gizlilik politikası (OAuth onay ekranı için) | ❌ Yok | doğrulanamadı, bkz. aşağısı |
| Organization (ajans) hesabı | Önerilen | [FAQ](https://developers.google.com/my-business/content/faq) |
| Yasal iş gerekçesi | Ürün açıklamasıyla gösterilebilir | [FAQ](https://developers.google.com/my-business/content/faq) |

### 6. Uyulması gereken önemli politika kuralları

Kaynak: [Business Profile APIs policies](https://developers.google.com/my-business/content/policies)

- API yalnızca **sahibi olduğumuz veya yönetmeye yetkili olduğumuz** işletmeler için kullanılabilir.
- ⚠️ İçerik önceden çekilemez, önbelleğe alınamaz, indekslenemez ve saklanamaz. Saklanan sınırlı içerik **en fazla 30 gün** tutulabilir, **güvenli** saklanmalı ve *"cannot be manipulated or aggregated in any way"*, yani hiçbir şekilde işlenemez ya da birleştirilemez.
- Araçta yapılan değişiklikler işletmeye **48 saat içinde** bildirilmeli.
- İşletme ayrılmak isterse hesabının bağlantısını kesmek için **7 iş günü** içinde imkân sağlanmalı.
- Google istediğinde **7 gün içinde** bir demo hesap verilmeli.
- Google'ın istediği atıf (attribution) gösterilmeli ve değiştirilmemeli.

### 7. Benzer araçlar bu API'yi nasıl kullanıyor?

- Birdeye ve benzeri yorum yönetim araçları, işletmenin Google hesabını OAuth ile bağlatıp yorumları tek panelde gösteriyor ve yanıtlatıyor. Google'ın FAQ'sunda anlatılan "3P partner = yönetici" modeli de bunu destekliyor. ([FAQ](https://developers.google.com/my-business/content/faq), [Birdeye blog](https://birdeye.com/blog/?p=64353))
- Bazı servisler (Outscraper vb.) yorumları kazıma (scraping) yoluyla topluyor. Bu resmi yol değil ve Google şartlarına aykırı olabilir, **önermiyorum**. ([Outscraper](https://outscraper.com/limitless-google-business-reviews-api/))

---

## Emin olunamayanlar (doğrulanamadı)

- **Ücret:** Business Profile API'nin ücretsiz olduğu hiçbir resmi sayfada açıkça yazmıyor. Yaygın kanı ücretsiz olduğu yönünde, ama **doğrulanamadı**.
- **v4 yorum uçlarının geleceği:** Google'ın [kapatma takvimi (sunset dates)](https://developers.google.com/my-business/content/sunset-dates) sayfasında yorum uçları listelenmiyor, yani resmi olarak kapatılmıyor. Ancak 2026'da bir geliştirici, onay aldıktan sonra v4 yorum ucunda 404/403 hatası aldığını yazmış ([Google Developer forumu](https://discuss.google.dev/t/business-profile-api-reviews-endpoint-mybusiness-googleapis-com-cant-be-enabled-basic-access-pending-10-business-days/389462)). Bu resmi bir açıklama değil, **doğrulanamadı**.
- **Gizlilik politikası şartı:** OAuth onay ekranı için gizlilik politikası linki gerektiği genel Google Cloud kuralı. Business Profile sayfalarında ayrıca yazmıyor, **doğrulanamadı**.
- **Analiz sonucu saklama:** Yorumlardan çıkardığımız duygu skorlarının "aggregate" yasağına girip girmediği net değil. **Doğrulanamadı**, Google'a veya bir hukukçuya sorulmalı.
- **Yorum uçlarının kotası:** Kota tablosunda v4 yorum API'si ayrıca yazmıyor.

## Öneriler

1. **Önce önkoşulları tamamlayalım:** Alan adı → basit bir web sitesi + gizlilik politikası → kendi şirket İşletme Profilimizi aç ve doğrula. 60 günlük süre ancak doğrulamadan sonra başlıyor, o yüzden **profili hemen açmak** gerekiyor.
2. **30 gün kuralına uygun mimari:** Yorum metinlerini en fazla 30 gün saklayalım. Onay gelmeden önce hangi verilerin saklanabileceğini Google'a (contact form üzerinden) soralım.
3. **Onay gelene kadar** mevcut yöntemlerle (yorum yapıştırma, QR geri bildirim) devam edelim. Kazıma (scraping) servisleri kullanmayalım.
4. "Yanıt öner" özelliğinde **kafecinin onayı olmadan otomatik yanıt göndermeyelim** (politika gereği).

## Başvuru: adım adım yapılacaklar (yönetici için)

1. ☐ İsim kararını ver, alan adını al (bkz. isim raporu).
2. ☐ Basit bir web sitesi yayınla: ürün tanıtımı, iletişim bilgileri, **gizlilik politikası** ve kullanım şartları.
3. ☐ SentiMap şirketi/markası için bir **Google İşletme Profili** oluştur ve doğrula. → **60 gün bekleme** buradan başlıyor.
4. ☐ GBP **Organization (ajans) hesabı** aç ([GBP yardım merkezi](https://developers.google.com/my-business/content/prereqs)).
5. ☐ [Google Cloud Console](https://console.cloud.google.com/)'da bir proje oluştur ve **Proje Numarası**nı not al.
6. ☐ 60 gün dolunca [GBP API contact form](https://developers.google.com/my-business/content/prereqs)'u doldur → "Application for Basic API Access". Profilde sahip/yönetici olarak kayıtlı e-postayı kullan.
7. ☐ En fazla 14 gün içinde e-posta ile cevap gelir. Cloud Console'da kota **300 QPM** görünüyorsa onay verilmiştir.
8. ☐ API'leri projede etkinleştir ([Basic setup](https://developers.google.com/my-business/content/basic-setup)), OAuth onay ekranını `business.manage` izniyle ayarla.
9. ☐ Pilot bir kafeyle "Google ile bağlan" akışını dene. Kafe bizi **yönetici** olarak eklesin.

---

## Kaynaklar (erişim: 04.12.2026)

- https://developers.google.com/my-business/content/prereqs
- https://developers.google.com/my-business/content/faq
- https://developers.google.com/my-business/content/limits
- https://developers.google.com/my-business/content/policies
- https://developers.google.com/my-business/content/review-data
- https://developers.google.com/my-business/content/sunset-dates
- https://developers.google.com/my-business/content/basic-setup
- https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/list
- https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/updateReply
- https://developers.google.com/maps/documentation/javascript/place-reviews
- https://discuss.google.dev/t/business-profile-api-reviews-endpoint-mybusiness-googleapis-com-cant-be-enabled-basic-access-pending-10-business-days/389462
- https://birdeye.com/blog/?p=64353
- https://outscraper.com/limitless-google-business-reviews-api/

> Kullanılan araç: Claude Code (Claude Opus 5.5) — web araması ve resmi Google sayfalarının okunması. Bilgiler kaynak linkleriyle verildi. Ece'nin en az 3 linki açıp doğrulaması gerekiyor.
