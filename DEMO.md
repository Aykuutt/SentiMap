# SentiMap — Sunum Senaryosu (~4 dakika)

**Hikâye:** Gezgin rotasını planlar, bir kafeye uğrar ve QR ile yorum bırakır. İşletme bu yorumu anında görür, anlar, yanıtlar ve aksiyon alır.
*"Yorum topla → anla → cevap ver → düzelt"* döngüsü.

## Hazırlık (sunumdan önce)

1. `npm run dev` ile uygulamayı açın: http://localhost:5173
2. **İki sekme açın:**
   - Sekme A: tanıtım sayfasında **Demoyu inceleyin** (ya da **Giriş yap** → **Demo işletmeyle dene**)
   - Sekme B: tanıtım sayfasının altındaki **Gezgin girişi** → **Demo gezi planıyla dene**

   İki sekme aynı tarayıcıda oturumu paylaşır. Bu yüzden portallar arasında üst çubuktaki **Gezgin görünümü / İşletme görünümü** butonuyla geçin, ya da sekme B'yi gizli pencerede açın.
3. Sekme A'da **QR Geri Bildirim → Formu aç** ile açılan müşteri formunu üçüncü bir sekmede hazır tutun. Site yayındaysa jüri QR'ı kendi telefonuyla okutabilir.
4. İsteğe bağlı: `.env`'e Gemini anahtarı eklenirse öneriler ve yanıtlar yoruma özel yazılır.

## Akış

| Süre | Ekran | Ne gösterilir | Ne söylenir |
| --- | --- | --- | --- |
| 0:00 | Tanıtım sayfası | Başlık, panel önizleme sekmeleri, fiyat bölümü | "Tek platform: işletmeye yorum içgörüsü, gezgine kişisel rota." |
| 0:20 | Gezgin → **Gezi Planla** | İstanbul planı, 3 rota seçeneği, harita, bir durağa tıklama | "Tercihlere göre 3 alternatif rota; duraklar gerçek konumlarında, ulaşım hatlarıyla." |
| 0:50 | Gezgin → **Asistan** | Hızlı öneri: "Daha ekonomik yap" | "Planı sohbetle değiştiriyoruz." (Gemini yoksa bunun için anahtar gerektiğini söyler.) |
| 1:10 | Müşteri formu sekmesi | 2 yıldız + "Sipariş geç geldi, garson ilgisizdi" → Gönder | "Gezgin kafeye uğradı, masadaki QR'ı okuttu. Giriş yok, 10 saniye." |
| 1:30 | İşletme → **QR Geri Bildirim** → Yenile | Yeni yorum listede, ortalama güncellendi | "Olumsuz yorum Google'a düşmeden işletmeye ulaştı." |
| 1:50 | İşletme → **Genel Bakış** | Duygu skoru, dağılım, **Konulara göre** kartı (Servis: Öncelik) | "Sadece 'puan düştü' değil, *neden* düştüğü: servis." |
| 2:30 | İşletme → **Yorumlar** → yeni yorumda **Yanıt öner** | Samimi ↔ Resmi geçişi, kopyala | "Yanıtı yazmak 10 saniye; işletme düzenleyip Google'da paylaşır." |
| 3:00 | İşletme → **Aksiyon Planı** | En üstte "Servis hızını iyileştirin (Servis 2,5/10)" → işaretle | "Yorumdan somut göreve. İlerleme takip ediliyor." |
| 3:30 | Kapanış | Genel Bakış | "Yorum topla → anla → cevap ver → düzelt. Google'ın 5 yorum sınırı olmadan, işletmenin kendi müşterilerinden." |

## Sık sorulabilecek sorular

- **Duygu analizi nasıl çalışıyor?** Türkçe sözlük tabanlı ve ek almış kelimeleri tanıyor. "değil", "tavsiye etmiyorum" gibi olumsuzlukları ayırt ediyor. Yorumu "ama" ve noktalama işaretlerinden parçalara bölüp her parçayı konusuyla eşleştiriyor. Gemini bağlanınca öneriler ve yanıtlar yoruma özel yazılıyor.
- **Google yorumları?** Google Places API (New) ile otomatik geliyor. Google bir mekan için en fazla 5 yorum paylaştığı için QR toplama bu sınırı aşmanın yolu.
- **Veriler nerede?** QR geri bildirimleri sunucu veritabanında saklanıyor. Demo sürümde oturumlar cihazda tutuluyor, gerçek hesap sistemi yol haritasında.
- **Maliyet?** Haritalar OpenStreetMap ile ücretsiz, Gemini'nin ücretsiz katmanı var. Google Places için aylık ücretsiz kota içinde kalınıyor.

## Bir şey ters giderse

- **İnternet yoksa:** Harita karoları yüklenmez ama rota listesi, analiz, QR formu ve yanıt taslakları çalışır.
- **Veriler karıştıysa:** Çıkış yapıp demo butonuna tekrar basın, her seferinde temiz bir demo oluşur.
