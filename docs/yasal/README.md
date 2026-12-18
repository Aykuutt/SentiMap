# ⚖️ Yasal metin taslakları

> **Taslaktır, yayından önce hukuk uzmanı kontrolü gerekir.**

**Hazırlayan:** Sude Çukurtaş · **Kontrol:** Ece Aktürk · **Tarih:** 18.12.2026 · Issue: #29

| Dosya | Sitedeki yeri |
| --- | --- |
| [kvkk-aydinlatma-metni.md](kvkk-aydinlatma-metni.md) | `#kvkk` |
| [gizlilik-politikasi.md](gizlilik-politikasi.md) | `#gizlilik` |
| [kullanim-kosullari.md](kullanim-kosullari.md) | `#kosullar` |
| [yerel-depolama.md](yerel-depolama.md) | Henüz sayfası yok; `#gizlilik` sayfasına bölüm olarak eklenebilir |

Her dosyada **"Ekip notları"** başlığına kadar olan kısım sitede yayınlanacak metindir. Ekip notları ve kaynaklar yayınlanmaz. `[Köşeli parantez]` içindeki yerler yönetici kararıyla doldurulacak.

Metinler `main` dalının 15.12.2026 tarihli hâline (`b04e740`) göre, kod okunarak yazıldı. Hesap sistemi gelince ya da veri akışı değişince güncellenmeli.

## Yayından önce karar verilmesi gerekenler (yönetici)

1. **Gemini'nin ücretsiz katmanı gerçek müşteri verisiyle kullanılmamalı.** Google'ın koşulları ücretsiz katman için açıkça *"Do not submit sensitive, confidential, or personal information to the Unpaid Services"* diyor. Gönderilen içerik ürün geliştirmede kullanılabiliyor ve insanlar tarafından okunabiliyor ([Gemini API koşulları](https://ai.google.dev/gemini-api/terms)). Uygulama ise yorum metinlerini, yanıt taslağında ayrıca müşterinin adını Gemini'ye gönderiyor. Seçenekler: gerçek kafelerle faturalandırması açık bir projeye geçmek **ya da** canlıda Gemini'yi kapalı tutmak (uygulama anahtarsız da çalışıyor). Müşteri adını göndermemek riski azaltır ama yorum metninin içinde de kişisel veri olabilir.
2. **Veri sorumlusu kim?** Metinlerde şirket/kişi adı, adres ve iletişim e-postası boş. Veri sorumlusunun kimliği aydınlatmada zorunlu (KVKK m. 10/1-a).
3. **QR yorumlarında kafenin ve Mekanly'nin rolü.** Taslak, kafeyi veri sorumlusu, Mekanly'yi onun adına çalışan veri işleyen kabul ediyor. Hukukçu onaylamalı; onaylanırsa kafelerle bir veri işleme sözleşmesi yapılması da sorulmalı.
4. **Yurt dışına aktarım.** Google hizmetleri için KVKK m. 9'daki yollardan biri (ör. standart sözleşme) gerekiyor. Standart sözleşme imzadan sonra **5 iş günü içinde** Kuruma bildiriliyor ([KVKK m. 9/5](https://www.mevzuat.gov.tr/mevzuatmetin/1.5.6698.pdf)). Repoda bu konuda yapılmış bir çalışma görünmüyor.
5. **Saklama süresi.** Sunucudaki QR yorumları için süre sınırı ve silme ekranı yok. Bir süre belirlenmeli. Öneri: 24 ay. Bu rakam yasal bir süre değil, "gerektiği kadar sakla" ilkesine göre bizim önerimiz.
6. **VERBİS kaydı.** 50'den az çalışan ve 100 milyon TL'den az bilanço istisnasına girmemiz olası, ama hukukçu teyit etmeli. Güncel sınırı resmî sitede değil, ikincil kaynakta bulduk ([Alomaliye, 13.01.2026](https://www.alomaliye.com/2026/01/13/kisisel-verileri-koruma-kurulunun-2025-1572-sayili-kararinin-uygulama-esaslari/)).
7. **Google mekânları OpenStreetMap üzerinde gösteriliyor.** Google'ın kuralı, Places sonuçları haritada gösterilecekse Google haritası kullanılmasını istiyor ([Places API politikaları](https://developers.google.com/maps/documentation/places/web-service/policies)). "Mekân Keşfet" ekranı bu sonuçları OpenStreetMap üzerinde işaretliyor (`PlaceExplorer.jsx`). Places anahtarı canlıda açılacaksa harita değiştirilmeli ya da sonuçlar yalnızca liste olarak gösterilmeli.

## Sitede düzeltilmesi gereken ifadeler

Bu PR'da koda dokunulmadı.

| Nerede | Şu an | Sorun |
| --- | --- | --- |
| QR formu (`FeedbackPage.jsx`) | "Yorumunuz yalnızca işletmeyle paylaşılır" | Gemini açıksa yorum metni Google'a da gönderiliyor. Öneri: "Yorumunuz işletmeye iletilir, herkese açık yayınlanmaz." |
| Tanıtım sayfası SSS, "Verilerim nerede saklanıyor?" (`Landing.jsx`) | "yalnızca siz görebilirsiniz" / "yalnızca kullandığınız tarayıcıda tutulur" | Saklama yeri doğru, ama yorumlar incelenmek için sunucuya, Gemini açıksa Google'a da gidiyor. |
| Gezgin girişi (`AuthView.jsx`) | "bilgileriniz yalnızca bu cihazda saklanır" | Ad ve e-posta için doğru. Gezi tercihleri ve sohbet, plan hazırlanırken sunucuya, Gemini açıksa Google'a da gidiyor. |
| `legalContent.js`, gizlilik | IP "en fazla bir saat" bellekte | Garanti değil. Eski kayıtlar aynı adresten yeni gönderimde, 500 gönderimde bir yapılan temizlikte ya da sunucu yeniden başlayınca siliniyor. |
| `legalContent.js`, gizlilik | Google Fonts, Google fotoğrafları ve OpenStreetMap yazmıyor | Tarayıcı; yazı tipi, fotoğraf ve harita için bu sunuculara doğrudan bağlanıyor; IP adresi onlara görünüyor. |
