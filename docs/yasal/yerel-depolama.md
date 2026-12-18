> **Taslaktır, yayından önce hukuk uzmanı kontrolü gerekir.**

# Çerez ve yerel depolama bilgisi

Son güncelleme: [yayın tarihi]

Mekanly **çerez kullanmaz**; reklam veya ziyaretçi takibi yapan bir araç da yoktur. Bunun yerine bazı bilgileri tarayıcınızın "yerel depolama" alanında tutar. Yerel depolama, sitenin kendi cihazınızda sakladığı küçük notlar gibidir; siz silene kadar kalır.

## Tarayıcınızda neler tutuluyor?

| Ne | Ne işe yarar | Kayıt adı |
| --- | --- | --- |
| Oturum bilginiz (adınız veya işletme adınız, yazdıysanız e-postanız) | Siteyi yeniden açtığınızda panelinizin gelmesi | `sentimap_user`, `sentimap_token` |
| Panele yapıştırdığınız yorumlar | Yorumlarınızın kaybolmaması | `sentimap_manual_reviews::…` |
| QR sayfanızın kodu ve gizli anahtarı | Gelen QR yorumlarını panelinizde okuyabilmeniz | `sentimap_feedback::…` |
| Tamamladığınız yapılacaklar | İşaretlerinizin kalması | `sentimap_actions_done::…` |
| Kurulum adımlarını geçtiğiniz bilgisi | Aynı adımların tekrar çıkmaması | `sentimap_onboarded::…` |
| Gezi tercihleriniz, planınız ve son 30 mesaj | Planınızın kaybolmaması | `sentimap_trip` |
| Kaydettiğiniz mekânlar | Listenizin kalması | `sentimap_saved_places` |
| Gezgin panelinde son açtığınız bölüm | Kaldığınız yerden devam etmeniz | `sentimap_customer_section` |
| Açık / koyu tema tercihiniz | Görünümün hatırlanması | `sentimap-theme` |

Yorumlar ve gezi tercihleri gibi bazı bilgiler, ilgili özelliği kullandığınızda işlenmek üzere sunucumuza da gönderilir. Ayrıntısı [gizlilik politikasındadır](gizlilik-politikasi.md).

QR koduyla yorum bırakan müşterinin puanı, yorumu ve adı kendi tarayıcısında saklanmaz.

## Nasıl silersiniz?

- **Çıkış yapmak** yalnızca oturum bilginizi siler. Yorumlarınız, QR anahtarınız ve planlarınız tarayıcıda kalır.
- **Hepsini silmek için** tarayıcınızın ayarlarından bu siteye ait "site verilerini" temizleyin.

**Dikkat:** Temizlerseniz yapıştırdığınız yorumlar geri gelmez. QR anahtarınız da silineceği için daha önce gelen QR yorumlarına panelden ulaşamazsınız.

## Diğer siteler

Yazı tipi Google Fonts'tan, işletme fotoğrafları Google'dan, haritalar OpenStreetMap'ten yüklenir. Bu sırada tarayıcınız onlara doğrudan bağlanır ve IP adresinizi görebilirler.

---

## Ekip notları (sitede yayınlanmaz)

- Liste, `frontend/src` içindeki tüm `localStorage` kullanımları taranarak çıkarıldı. `document.cookie`, `sessionStorage` ve `indexedDB` kullanımı yok; backend de çerez yazmıyor.
- **Onay penceresi gerekir mi?** KVKK'nın Çerez Rehberi, local storage konusunda yönlendirme yapmadığını açıkça söylüyor (bölüm 1.2). Rehberdeki "kullanıcının istediği hizmet için kesinlikle gerekli" ölçütü benzetmeyle uygulanırsa açık rıza gerekmiyor gibi görünüyor, ancak bu **doğrulanamadı**; hukukçu teyit etmeli.
- 3. haftada oturum çerezi gelirse "çerez kullanmaz" cümlesi yanlış olur, bu metin güncellenmeli.
- Kayıt adlarındaki `sentimap` eski ürün adından kalma. Değiştirilirse mevcut kullanıcıların tarayıcıdaki verisi de taşınmalı.

## Kaynaklar (erişim: 18.12.2026)

| Dayanak | Kaynak |
| --- | --- |
| Rehberin kapsamı (1.2) ve "kesinlikle gerekli" ölçütü (Kriter B) | [Çerez Uygulamaları Hakkında Rehber, KVKK](https://www.kvkk.gov.tr/Icerik/7353/Cerez-Uygulamalari-Hakkinda-Rehber) |
| Aydınlatma yükümlülüğü (m. 10) | [6698 sayılı Kanun, mevzuat.gov.tr](https://www.mevzuat.gov.tr/mevzuatmetin/1.5.6698.pdf) |
