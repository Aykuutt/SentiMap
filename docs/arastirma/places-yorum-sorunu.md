# Google'dan yorum ve fotoğraf gelmiyor (Places API (New)) — araştırma

**Hazırlayan:** Sude Çukurtaş · **Kontrol:** Ece Aktürk · **Tarih:** 08.12.2026 · Issue: #20

## Özet (5 satır)

1. Resmi belgelere göre `reviews` alanı **Enterprise + Atmosphere** kademesinde, `photos` ise **en ucuz kademe olan Essentials (IDs Only)** içinde. İkisi de ayrıca "açılması" gereken bir şey değil, alan maskesine yazmak yetiyor.
2. ⚠️ **En kritik bulgu:** En ucuz kademedeki `photos` da gelmiyor. Bu yüzden sorunun nedeni **ücret kademesi gibi görünmüyor**. Hesap ya da proje düzeyinde bir şeyden şüpheleniyoruz (faturalandırma hesabının ülkesi, kota, anahtar ya da proje).
3. Google'ın 2025–2026 sürüm notlarında yorumları veya fotoğrafları kısıtlayan bir duyuru yok. **Türkiye** için bir kısıt bulunamadı. Tek bölgesel kısıt **AEA (EEA)** için var ve faturalandırma hesabının **adresine** bağlı.
4. Yöneticinin bakması gereken ilk iki yer: **faturalandırma hesabının adresi/ülkesi** ve Cloud konsolunda Places API (New) için **API ve yöntem bazlı trafik**.
5. Alternatifler sınırlı: Places API (Legacy) yeni projelerde **Ekim 2026'dan beri açılamıyor**. Business Profile API ise yalnızca **yetki verilen kendi işletmelerimiz** için çalışıyor ve onay gerektiriyor (bkz. `hafta-01-google-api.md`).

## Yöneticinin karar vermesi / kontrol etmesi gerekenler

- [ ] Faturalandırma hesabının adresi AEA ülkesi mi? (Aşağıdaki kontrol listesinde 1. adım)
- [ ] Sorun Google tarafındaysa Google Maps Platform desteğine veya Issue Tracker'a kayıt açılsın mı?
- [ ] Sorun çözülene kadar "Google'da ara → işletmemi seç" yolu arayüzde "yorumlar şu an alınamıyor" diye mi işaretlensin?

---

## Bulgular

### Soru 1 — `reviews` ve `photos` hangi SKU / ücret kademesinde?

| Alan | Place Details (New) | Text Search (New) | Nearby Search (New) | Kaynak |
| --- | --- | --- | --- | --- |
| `reviews` | **Place Details Enterprise + Atmosphere** | Text Search Enterprise + Atmosphere | Nearby Search Enterprise + Atmosphere | [Place Data Fields (New)](https://developers.google.com/maps/documentation/places/web-service/data-fields) |
| `photos` | **Place Details Essentials (IDs Only)** | Text Search Pro | Nearby Search Pro | [Place Data Fields (New)](https://developers.google.com/maps/documentation/places/web-service/data-fields) |
| `rating`, `userRatingCount` | Place Details Enterprise | — | — | [Place Data Fields (New)](https://developers.google.com/maps/documentation/places/web-service/data-fields) |

- Faturalandırma kuralı: *"When you specify a field mask, the request is billed at the highest SKU applicable to the requested fields."* Yani bizim isteğimiz (`reviews` dahil) **Enterprise + Atmosphere** olarak ücretlendiriliyor. ([SKU details](https://developers.google.com/maps/billing-and-pricing/sku-details/places))
- Fiyat listesine göre "Place Details Enterprise + Atmosphere" için **aylık 1.000 ücretsiz** istek var. Sonrası 1.000 istek başına 25 $ (0–100.000 arası). Fotoğrafın kendisini indirmek ("Place Details Photos") ayrı bir SKU: 1.000 ücretsiz, sonra 1.000 başına 7 $. ([Pricing](https://developers.google.com/maps/billing-and-pricing/pricing))
- **Ayrıca açılması gereken bir kademe var mı?** İncelediğim resmi sayfaların hiçbiri bir kademenin ayrıca etkinleştirilmesini ya da başvuru yapılmasını şart koşmuyor. Kademeyi alan maskesi belirliyor. ([SKU details](https://developers.google.com/maps/billing-and-pricing/sku-details/places), [Place Details (New)](https://developers.google.com/maps/documentation/places/web-service/place-details))
- **Bizim kodumuz doğru mu?** `places_client.py` içindeki `DETAIL_FIELDS`, Place Details için doğru biçimde (`places.` öneki olmadan) `reviews` ve `photos` istiyor. Google'ın örneği de aynı biçimde: `rating,userRatingCount,reviews`. ([Place Details (New)](https://developers.google.com/maps/documentation/places/web-service/place-details))

### Soru 2 — Google yorum/fotoğrafı kısıtladı mı? Türkiye'ye özel bir kısıt var mı?

- **Sürüm notları:** Places API (New) sürüm notlarında 2026'daki girişler `entrances`/`navigationPoints` (06.08.2026), `transitStation` (20.05.2026), `openingDate` (17.03.2026) ve yeni yer türleri (12.02.2026). **Hiçbiri yorum ya da fotoğrafla ilgili değil.** ([Release notes](https://developers.google.com/maps/documentation/places/web-service/release-notes))
- 2025'te eklenen **yapay zekâ yorum özetleri** (`reviewSummary`) yalnızca belirli dil/ülkelerde var (İngilizce: Hindistan, İngiltere, ABD; Japonca: Japonya). Türkiye listede yok. Ancak bu **normal `reviews` alanını etkilemiyor**, sadece özet alanını etkiliyor. ([Release notes](https://developers.google.com/maps/documentation/places/web-service/release-notes), [Review summaries](https://developers.google.com/maps/documentation/places/web-service/review-summaries))
- **AEA (EEA) kuralları:** 8 Temmuz 2025'ten beri, faturalandırma hesabının **adresi Avrupa Ekonomik Alanı'ndaysa** ayrı şartlar uygulanıyor. Google'ın SSS'sinde şu cümle var: *"Certain content from some Google Maps Platform Services will no longer be returned."* SSS hangi içeriklerin döndürülmediğini tek tek saymıyor. **Türkiye AEA ülkeleri listesinde değil.** ([EEA FAQ](https://developers.google.com/maps/comms/eea/faq))
- Veri alanları sayfasında da bir uyarı var: *"Functionality varies by region."* ([Place Data Fields (New)](https://developers.google.com/maps/documentation/places/web-service/data-fields))
- **Sonuç:** Türkiye için yorum veya fotoğraf kısıtına dair **resmi bir kaynak bulunamadı**.

### Soru 3 — Alanlar neden hata vermeden boş geliyor olabilir?

Belgelerde ve kamuya açık kaynaklarda bulunan olası nedenler:

| Olası neden | Bizim durumumuza uyuyor mu? | Kaynak |
| --- | --- | --- |
| İşletmenin hiç fotoğrafı yok. Belgeye göre `photos[]` yalnızca *"if the place has related photographic content"* geliyor. | ❌ Hayır. 933–13.435 yorumu olan büyük mekânların fotoğrafsız olması pek olası değil. | [Place Photos (New)](https://developers.google.com/maps/documentation/places/web-service/place-photos) |
| Yorumlar yalnızca puan, metin yok (metinli yorum isteğe bağlı) | ❌ Hayır. Yüzlerce yorumu olan mekânlarda hiç metin olmaması pek olası değil. | [Place Details (Legacy)](https://developers.google.com/maps/documentation/places/web-service/legacy/details) |
| Alan maskesinde `reviews`/`photos` eksik ya da yanlış yazılmış | ❌ Kodda ikisi de doğru yazılmış (yukarıya bakın) | [Place Details (New)](https://developers.google.com/maps/documentation/places/web-service/place-details) |
| Bir ara katmanın boş yanıtı önbelleğe alması | ❌ Backend'de önbellek yok, `details()` her seferinde Google'a gidiyor | (kod incelemesi) |
| Faturalandırma hesabının adresi AEA'da olduğu için bazı içeriklerin döndürülmemesi | ❓ **Kontrol edilmeli.** Hesabın adresi bilinmiyor. | [EEA FAQ](https://developers.google.com/maps/comms/eea/faq) |
| `regionCode` parametresi: belgeye göre *"can affect results based on applicable law"* (ilgili yasalara göre sonucu etkileyebilir) | ❓ Biz `regionCode=TR` gönderiyoruz. Etkisi belgelenmemiş, denenebilir. | [Place Details (New)](https://developers.google.com/maps/documentation/places/web-service/place-details) |

- **Forum, Stack Overflow, Issue Tracker:** Aynı belirtiyi ("puan geliyor, `reviews` ve `photos` hiç gelmiyor, HTTP 200") anlatan bir kayıt **bulamadım**. Bulunan sayfaların çoğu, eksik alan maskesi gibi bizim durumumuza uymayan nedenleri anlatıyor.
- ⚠️ **Önemli çıkarım:** `photos` **en ucuz kademede** ve o da gelmiyor. Bu yüzden sorunun nedeni büyük olasılıkla "Enterprise + Atmosphere kademesi kapalı" değil. Bu bir çıkarım, belgelerde yazmıyor.

### Soru 4 — Yönetici Cloud konsolunda neye bakmalı?

→ Aşağıdaki **"Yönetici için adım adım kontrol listesi"** bölümüne bakın.

- Google Maps Platform'un kendi **Metrics** sayfasında trafik, hata ve gecikme grafikleri var. Bu grafikler **API, API yöntemi, yanıt kodu sınıfı ve kimlik bilgisi** (anahtar) bazında gruplanabiliyor. ([Reporting](https://developers.google.com/maps/reporting-and-monitoring/reporting))
- Daha ayrıntılı inceleme için: Cloud konsolu → **Monitoring → Metrics explorer** → "Consumed API" kaynağı → **Request Count** metriği. Bu metrik `method` ve `response_code` ile bölünebiliyor. ([Monitoring](https://developers.google.com/maps/reporting-and-monitoring/monitoring))
- Kotalar **Quotas** sayfasında görünüyor. Kotaya yalnızca başarılı istekler ve sunucu hatası veren istekler sayılıyor. ([Monitoring API usage](https://docs.cloud.google.com/apis/docs/monitoring))

### Soru 5 — Çözülmezse alternatif resmi yollar

| Yol | Şartı | Maliyet | Sınırı | Kaynak |
| --- | --- | --- | --- | --- |
| **Places API (Legacy)**: Place Details | *"As of October 2026, Places API (Legacy) can no longer be enabled for new Google Cloud projects. Existing projects remain fully supported."* Projede zaten açık değilse **kullanılamaz**. | Doğrulanamadı | En fazla 5 yorum. `reviews_sort=newest` ile en yenileri alınabiliyor. | [Place Details (Legacy)](https://developers.google.com/maps/documentation/places/web-service/legacy/details) |
| **Business Profile API** | Onaylı başvuru, 60+ gündür doğrulanmış İşletme Profili, web sitesi. İşletme sahibinin OAuth ile yetki vermesi gerekiyor. | Resmi sayfada yazmıyor (doğrulanamadı) | Yalnızca **yetki verilen** işletmelerde çalışıyor, rakipleri kapsamıyor. Saklama ve birleştirme kuralları var (30 gün). | `hafta-01-google-api.md`, [Prerequisites](https://developers.google.com/my-business/content/prereqs) |
| **Places API (New)**: sorun çözülürse | — | Enterprise + Atmosphere: aylık 1.000 ücretsiz, sonra 25 $/1.000 | En fazla 5 yorum, sıralama yalnızca "relevance" | [Pricing](https://developers.google.com/maps/billing-and-pricing/pricing), [REST reference](https://developers.google.com/maps/documentation/places/web-service/reference/rest/v1/places) |
| **Mevcut yollar**: yorum yapıştırma ve QR geri bildirim | — | Ücretsiz | Kafecinin emeğine bağlı | (mevcut ürün) |

> Kazıma (scraping) servisleri kuralımız gereği önerilmiyor.

---

## Emin olunamayanlar (doğrulanamadı)

- **Asıl neden:** Belgelerde "puan geliyor ama `reviews`/`photos` hiç gelmiyor" durumunu açıklayan bir madde yok. Neden **doğrulanamadı**. Yöneticinin kontrolleri (aşağıda) gerekiyor.
- **AEA kuralının hangi alanları kapsadığı:** SSS yalnızca "bazı içerikler döndürülmeyecek" diyor, yorum ve fotoğrafı açıkça saymıyor. AEA şartlarının tam metni (`cloud.google.com/terms/maps-platform/eea`) okunmadı. **Doğrulanamadı.**
- **`regionCode=TR`'nin etkisi:** Belge "ilgili yasalara göre sonucu etkileyebilir" diyor ama ayrıntı vermiyor. **Doğrulanamadı.**
- **Ücretsiz kota bitince ne olduğu:** 1.000 ücretsiz istek dolunca faturalandırma kapalıysa Google'ın hata mı döndürdüğü yoksa alanları sessizce mi çıkardığı belgelerde yazmıyor. **Doğrulanamadı.**
- **Fotoğraf sayısı:** `photos` en fazla 10 kayıt döndürüyor. Fotoğraf adları (`name`) zamanla geçersiz oluyor (*"the name can expire"*). Bu bizim sorunumuzu açıklamıyor çünkü alan hiç gelmiyor. ([Place Photos (New)](https://developers.google.com/maps/documentation/places/web-service/place-photos))

## Öneriler

1. **Yönetici önce kontrol listesindeki 1–4. adımları yapsın.** Özellikle faturalandırma hesabının adresine baksın, çünkü belgelenmiş tek "içerik döndürülmez" kuralı AEA kuralı.
2. **Backend'e küçük bir tanı kaydı eklensin (Nuri Enes):** `details()` yanıtında `reviews`/`photos` yoksa yanıttaki **alan adları** loglansın (içerik değil, anahtar değil). Aynı istek `regionCode` olmadan da bir kez denensin. Böylece sorun bizde mi Google'da mı anlaşılır.
3. **Arayüzde dürüst mesaj gösterilsin (Tuana):** Google'dan yorum gelmezse panel boş kalmasın. Bunun yerine "Google yorumları şu an alınamıyor. Yorumlarınızı yapıştırabilir veya QR geri bildirimini kullanabilirsiniz." gibi bir mesaj çıksın.
4. Kontroller sonuç vermezse **Google Maps Platform desteğine** (Cloud konsolu → Google Maps Platform → Support) kayıt açılsın. Kayda bu rapordaki tablo ve tarih eklensin. Anahtar paylaşılmasın.
5. Uzun vadede **Business Profile API başvurusu** sürsün (hafta 1 raporu). Kendi işletmesini bağlayan kafeci için tüm yorumları veren tek resmi yol bu.

## Yönetici için adım adım kontrol listesi (Cloud konsolu)

> Hiçbir ayar değiştirilmeyecek, yalnızca bakılıp not alınacak. Ekran görüntüsü alırken API anahtarı görünmesin.

1. ☐ **Faturalandırma hesabının ülkesi:** [console.cloud.google.com](https://console.cloud.google.com/) → sol menü **Billing (Faturalandırma)** → **Account management** / **Payment settings** → hesabın **adresini/ülkesini** not al. AEA ülkesiyse (Almanya, Hollanda vb.) bunu rapora ekle. ([EEA FAQ](https://developers.google.com/maps/comms/eea/faq))
2. ☐ **Faturalandırma bağlı mı:** Billing → **My projects** → SentiMap projesinin bir faturalandırma hesabına bağlı olup olmadığına bak. Bağlı değilse uyarı var mı, not al.
3. ☐ **Hangi API açık:** **APIs & Services → Enabled APIs & services** → listede **"Places API (New)"** var mı? Eski **"Places API"** (Legacy) de açık mı? İkisini de not al.
4. ☐ **Trafik ve hatalar:** **Google Maps Platform → Metrics** → API filtresinde "Places API (New)" seç → **Group by: API method**. 8 Aralık'taki `GetPlace` isteklerini ve **yanıt kodu** dağılımını (2xx / 4xx / 5xx) not al. ([Reporting](https://developers.google.com/maps/reporting-and-monitoring/reporting))
5. ☐ **Kota:** **APIs & Services → Places API (New) → Quotas & System Limits** → `GetPlace` ve "Enterprise + Atmosphere" ile ilgili satırlarda sınır **0** görünüyor mu ya da kullanım sınıra dayanmış mı, not al.
6. ☐ **Anahtar kısıtı:** **APIs & Services → Credentials** → backend'in kullandığı anahtarın **API restrictions** bölümünde "Places API (New)" seçili mi? (Anahtarın kendisini kopyalama, paylaşma.)
7. ☐ **Bütçe ve uyarılar:** Billing → **Budgets & alerts** ile **Reports**. Places SKU'larında "Place Details Enterprise + Atmosphere" satırı görünüyor mu? Görünüyorsa istek o kademeden faturalanıyor demektir.
8. ☐ Notları issue #20'ye yorum olarak yaz. Sonuç çıkmazsa Öneri 4'e (destek kaydı) geç.

---

## Kaynaklar (erişim: 08.12.2026)

Resmi Google kaynakları:
- https://developers.google.com/maps/documentation/places/web-service/data-fields
- https://developers.google.com/maps/billing-and-pricing/sku-details/places
- https://developers.google.com/maps/billing-and-pricing/pricing
- https://developers.google.com/maps/documentation/places/web-service/place-details
- https://developers.google.com/maps/documentation/places/web-service/reference/rest/v1/places
- https://developers.google.com/maps/documentation/places/web-service/place-photos
- https://developers.google.com/maps/documentation/places/web-service/release-notes
- https://developers.google.com/maps/documentation/places/web-service/review-summaries
- https://developers.google.com/maps/documentation/places/web-service/legacy/details
- https://developers.google.com/maps/comms/eea/faq
- https://developers.google.com/maps/reporting-and-monitoring/reporting
- https://developers.google.com/maps/reporting-and-monitoring/monitoring
- https://docs.cloud.google.com/apis/docs/monitoring
- https://developers.google.com/my-business/content/prereqs

> Kullanılan araç: Claude Code (Claude Opus 5.5): web araması ve resmi Google sayfalarının okunması. Forum, Stack Overflow ve Issue Tracker'da aynı belirtiyi anlatan bir kayıt bulunamadı. Ece'nin en az 3 linki açıp doğrulaması gerekiyor.
