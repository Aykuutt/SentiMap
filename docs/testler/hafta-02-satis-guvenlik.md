# Hafta 2 — Satış gözüyle test + güvenlik kontrolü

**Hazırlayan:** Ece Aktürk · **Kontrol:** Tuana Gürkan (`@tuanagurkan77`) · **Tarih:** 11.12.2026 · **Issue:** #31

## 1. Ne test edildi?

Mekanly uygulaması (güncel `main`, `25e1bd0`) yerel ortamda gerçek bir kafe/restoran sahibi gözüyle baştan sona incelendi.

- **Cihaz / tarayıcı:**
  - Masaüstü: Chrome, Windows (`1280×800`), açık ve koyu tema
  - Telefon görünümü: Chrome DevTools iPhone 12 (`390×844`), açık ve koyu tema
- **Test edilen akışlar (Bölüm A):**
  1. Tanıtım sayfası — ilk 10 saniye anlaşılırlık, fiyat, SSS, alt bilgi ve güven unsurları
  2. `Ücretsiz başlayın` → işletme ekleme (`Burdur Kahve`) → PIN → 3 adımlı kurulum → yorum yapıştırma → analiz
  3. Demo panel (`Moda Kahve (Demo)`) — Genel bakış, Yorumlar (yeni arama kutusu dahil), QR geri bildirimi, Rakipler, Yapılacaklar, PDF rapor ve Gezgin görünümü
- **Teknik kontrol:** Test boyunca konsol hatası (`0`) ve başarısız ağ isteği (`0`) oluşmadı; mobil `390px` genişlikte yatay taşma saptanmadı; eski marka adı görünür metinlerde yer almıyor; Yorumlar arama kutusu doğru çalışıyor.

---

## 2. Bölüm A — Satış gözüyle test bulguları (15 bulgu)

> Önem sınıflandırması: **Satışı engelliyor** (kafe sahibi kaydolmaz / ödeme yapmaz) · **Satışı zorlaştırıyor** (güveni düşürür / kafa karıştırır) · **Küçük** (görsel / rötuş)

| # | Nerede | Ne oldu (Kafe sahibi gözüyle) | Beklenen | Önem | Issue / Takip |
| --- | --- | --- | --- | --- | --- |
| 1 | Tanıtım → Alt bilgi & Fiyat | Hakkımızda/şirket unvanı, iletişim e-postası, telefon/WhatsApp, KVKK, Gizlilik Politikası ve Kullanım Koşulları yok; Pilot işletme programında başvuru kanalı yok | Alt bilgide yasal sayfalar ve gerçek iletişim kanalı olmalı; Pilot kartı doğrudan başvuruya yönlendirmeli | **Satışı engelliyor** | #29, #30 (Hafta 2 aktif) |
| 2 | Kayıt (`#basla`) → PIN | Yeni işletme eklerken e-posta/şifre yerine `Yönetici PIN’i` isteniyor; özel PIN (`5678`) reddedilip `Demo PIN: 1234` zorunlu tutuluyor | İşletme sahibi kendi hesabını ve şifresini oluşturabilmeli | **Satışı engelliyor** | Hafta 3 yol haritası |
| 3 | Tanıtım (`#nasil`, `#sss`) ↔ Kayıt (`#basla`) | Tanıtım *"Google’da arayın, puanınız ve rakipleriniz otomatik gelir"* diyor ama `#basla` ekranında Google araması kapalı; yorumları `5 \| Yorum` biçiminde elle yapıştırmak gerekiyor | Tanıtım vaadi gerçek kayıt akışıyla tutarlı olmalı | **Satışı engelliyor** | #33 |
| 4 | Demo Panel → Rakipler | Önemli bir satış vaadi olan **Rakipler** sekmesi `Moda Kahve (Demo)` hesabında bile tamamen kilitli ve boş görünüyor | Demo panelde örnek rakip verileriyle bölge sıralaması gösterilmeli | **Satışı engelliyor** | #32 |
| 5 | Panel → Genel bakış | **Raporu indirin** butonu gerçek PDF dosyası indirmiyor, yalnızca tarayıcı yazdırma penceresini açıyor | Doğrudan PDF indirilmeli veya buton adı *"Raporu yazdır / PDF kaydet"* olmalı | **Satışı engelliyor** | #34 |
| 6 | Tanıtım → SSS (`Verilerim nerede saklanıyor?`) | Elle eklenen yorumlar yalnızca o tarayıcıda saklanıyor; cihaz değişince veya önbellek silinince veriye ulaşılamıyor | İşletme verileri sunucuda, hesaba bağlı saklanmalı | **Satışı engelliyor** | Hafta 3 yol haritası |
| 7 | Panel → Genel bakış (yeni işletme) | `3 \| Fena değil ama fiyatlar biraz yüksek, ortam çok sakin` yorumunda *"Fena değil"* Beğenilenler'de sayılıyor; tek bahsedilen konularda puan `—` kalıyor | *"Fena değil"* nötr sayılmalı ve 1 bahsedilmede de konu puanı anlaşılır gösterilmeli | **Satışı zorlaştırıyor** | — |
| 8 | Panel → Yorumlar (`Anahtar kelimeler`) | Anahtar kelimeler listesinde ilk sırada `Biraz` (7 kez) ve `Tekrar` (3 kez) gibi aksiyon değeri olmayan sözcükler öne çıkıyor | Dolgu kelimeler (stop-word) filtrelenip ürün/hizmet kelimeleri öne çıkarılmalı | **Satışı zorlaştırıyor** | — |
| 9 | Tanıtım, Kayıt & Panel üst çubuğu | Kafe sahibinin yönetim panelinde `Gezgin görünümü` butonu ve ana sayfada `Gezginler` rota planlayıcı sekmesi ürün odağını dağıtıyor | B2B işletme deneyimi ile bireysel gezgin akışı birbirinden ayrılmalı | **Satışı zorlaştırıyor** | — |
| 10 | Tanıtım → Fiyat | `0 ₺ / ay` erken erişim sonrası fiyat bandı hiç belirtilmemiş; işletme sahibi sürpriz ücret endişesi yaşar | Erken erişim sonrası tahmini fiyat bandı veya *"erken erişim işletmelerine özel indirim"* net yazılmalı | **Satışı zorlaştırıyor** | — |
| 11 | Panel → QR geri bildirimi | `QR görselini indirin` çıplak, markasız bir QR PNG indiriyor (işletme adı / çağrı metni yok); ayrıca yerel adresteki indirilmiş PNG canlıya geçince basılı çıktıda kendiliğinden güncellenmez | Masa kartı formatında (logo/isim + *"Deneyiminizi puanlayın"*) indirilebilmeli ve uyarı net olmalı | **Satışı zorlaştırıyor** | — |
| 12 | Kayıt (`#basla`) | Üst/sol tanıtım bloğu büyük olduğu için `İşletmenizi ekleyin` formu ilk açılışta (özellikle mobilde) ekranın aşağısında kalıyor | Kayıt formu mobilde ilk ekranda doğrudan görünmeli | **Satışı zorlaştırıyor** | — |
| 13 | Panel → Genel bakış | Üst başlık kartında ve hemen altındaki `Bu hafta` kartında aynı **Raporu indirin** butonu iki kez yer alıyor | Tek bir net konumda olmalı | **Küçük** | — |
| 14 | Panel üst kartı (Mobil `390px`) | İşletme adı `Moda Kahve (D...` şeklinde kesiliyor | Uzun işletme adları ikinci satıra geçebilmeli | **Küçük** | — |
| 15 | Panel gezinme (`1280×800`) | Windows kaydırma çubuğu nedeniyle `1280×800` masaüstü genişliğinde sol menü kaybolup mobil alt bar açılıyor | Masaüstü kırılım noktası `1280px` yerine `1024px` (`lg`) civarında olmalı | **Küçük** | — |

### Kafe sahibi gözüyle: "Bunu kesin isterim" vs "Gerek yok / Kafam karıştı"

- **Bunu kesin isterim:**
  - Tanıtım sayfasında ilk 10 saniyede ürünün ne yaptığı çok net anlaşılıyor (*"Kötü yorumu, büyümeden yakalayın"*).
  - Masa QR geri bildirim formu (uygulama indirmeden 10 saniyede yorum bırakma) ve yorumun anında panele düşmesi çok pratik.
  - Haftalık özet, Yapılacaklar listesi, yeni Yorumlar arama kutusu ve `Samimi / Resmi` yanıt taslağı günlük operasyonda ciddi zaman kazandırır.
- **Gerek yok / Kafam karıştı:**
  - `Demo PIN: 1234`, verinin sadece tarayıcıda kalması ve iletişim/KVKK eksikliği güven vermiyor.
  - Tanıtımda otomatik denilen Google akışının kapalı olması ve Demo'da bile Rakipler'in boş çıkması hayal kırıklığı yaratıyor.
  - İşletme panelinin tepesindeki `Gezgin görünümü` kafe sahibi için gereksiz ve kafa karıştırıcı.

### Ekran görüntüleri (Bölüm A)

- [Alt bilgi — yasal sayfalar ve iletişim eksik (#1)](gorseller/hafta-02/footer-guven-eksik.png)
- [Fiyat ve Pilot programı (#1, #10)](gorseller/hafta-02/fiyat-pilot-belirsiz.png)
- [Yeni kayıtta Demo PIN: 1234 zorunluluğu (#2)](gorseller/hafta-02/kayit-demo-pin.png)
- [Kayıt ekranında Google araması kapalı (#3, #33)](gorseller/hafta-02/kayit-google-kapali.png)
- [Demo Rakipler sekmesi kilitli (#4, #32)](gorseller/hafta-02/demo-rakipler-kilitli.png)
- [Genel bakış — Raporu indirin, çift buton ve 1280px alt bar (#5, #13, #15, #34)](gorseller/hafta-02/genel-bakis-cift-buton.png)
- [Yorumlar — Anahtar kelimelerde "Biraz" ve "Tekrar" (#8)](gorseller/hafta-02/yorumlar-anahtar-kelime.png)
- [İşletme panelinde Gezgin görünümü (#9)](gorseller/hafta-02/gezgin-kafa-karisikligi.png)
- [QR geri bildirim yerel adres uyarısı (#11)](gorseller/hafta-02/qr-lokal-uyari.png)
- [Mobilde kesilen işletme başlığı (#14)](gorseller/hafta-02/mobil-baslik-kesik.png)

---

## 3. Bölüm B — Güvenlik kontrolü (Gün 4–6 · Beklemede)

> **Durum:** Nuri Enes (#27 — API hız sınırları) ve Dilara'nın (#28 — üretim ayarları & güvenlik başlıkları) PR'ları `main`'e birleştiğinde **yalnızca localhost'ta** test edilip işaretlenecektir.

- [ ] Yapay zekâ ve harita özellikleri art arda hızlı kullanıldığında "çok fazla istek" (429) mesajı çıkıyor
- [ ] QR formu: art arda gönderimde hız sınırı çalışıyor (4. gönderimde Türkçe uyarı)
- [ ] Tarayıcı geliştirici araçları (Ağ sekmesi) yanıtlarında güvenlik başlıkları görünüyor
- [ ] Normal kullanımda (gezinme, demo, yorum ekleme) hiçbir yerde gereksiz hata çıkmıyor

*(Güvenlik açığı gibi görünen bir bulgu tespit edilirse bu rapora ve GitHub issue'larına yazılmaz; doğrudan yöneticiye özelden iletilir.)*

---

## 4. Genel izlenim

Mekanly'nin marka yenilemesi, sade Türkçe metinleri, mobil uyumu ve yeni Yorumlar arama kutusu 1. haftaya göre çok ciddi bir sıçrama sağlamış. Bir kafe sahibini 10 saniyede yakalayacak güçlü bir değer önerisi (QR geri bildirimi, haftalık özet, yanıt taslağı, yapılacaklar) hazır. Ancak gerçek bir kafe sahibine satış yapabilmek için öncelikle yasal/iletişim güveninin (#29, #30), Demo Rakipler ekranının (#32), tanıtım–kayıt tutarlılığının (#33) ve 3. haftadaki gerçek hesap + sunucu kaydı altyapısının tamamlanması şart.
