# Hesap sistemi araştırması (3. hafta için)

**Hazırlayan:** Sude Çukurtaş · **Kontrol:** Ece Aktürk · **Tarih:** 18.12.2026 · Issue: #29

## Özet

1. Üç yöntem de Flask ile yapılabiliyor; pilot ölçeğinde ücret gerektiren bir adım görmedik.
2. **Öneri: önce Google ile giriş, ardından e-postaya giriş bağlantısı.** Şifre saklamayız, "şifremi unuttum" ekranı da gerekmez.
3. Google ile girişte yalnızca ad, e-posta ve profil istersek kullanıcılar "doğrulanmamış uygulama" uyarısı görmüyor.
4. E-posta + şifre en çok iş ve en çok sorumluluk getiren seçenek; ilk sürüm için önerilmiyor.
5. **Karar:** Yönetici yöntemi, e-posta servisini ve alan adını seçmeli.

## Yöneticinin karar vermesi gerekenler

- [ ] **Yöntem:** Google + e-posta bağlantısı (öneri) mı, yalnızca biri mi?
- [ ] **Alan adı:** Kendi adımızdan e-posta göndermek için gerekli. Henüz yoksa 3. haftada yalnızca Google ile başlanabilir.
- [ ] **E-posta servisi:** Resend gibi bir servisin ücretsiz katmanı kullanılsın mı? Kayıtta kart istenirse durulup yöneticiye sorulacak.
- [ ] **Google Cloud projesi:** Giriş için hangi hesap altında proje açılacak?
- [ ] **Yeni paketler:** `Authlib` ve `Flask-Login` eklensin mi? (Proje kuralı: yeni paket önce ekibe sorulur.)
- [ ] **Tarayıcıdaki eski veriler:** Kullanıcı ilk girişte yorumlarını ve QR anahtarını hesabına aktarabilsin mi? Aktarılmazsa eski QR yorumlarına yeni cihazdan ulaşılamaz.
- [ ] **Gezginler:** Hesap yalnızca işletmeler için mi olacak? (Öneri: evet, gereksiz veri toplanmaz.)

## Şu anki durum

- İşletme girişi ad + herkese açık demo PIN'i (`1234`) ile yapılıyor. Gerçek bir kimlik kontrolü yok.
- Oturum, yapıştırılan yorumlar ve QR anahtarı tarayıcıda; başka cihazdan görünmüyor.
- Veritabanında `User` tablosu tanımlı ama giriş için kullanılmıyor. `password_hash` alanı zorunlu; şifresiz yöntem seçilirse isteğe bağlı yapılmalı.

## Karşılaştırma

| | E-posta + şifre | E-postaya giriş bağlantısı | Google ile giriş |
| --- | --- | --- | --- |
| **Kullanıcı için kolaylık** | Orta: şifre belirlenir, unutulabilir | İyi: şifre yok, ama girişte e-postaya bakmak gerekir | Çok iyi: birkaç dokunuş; Google hesabı gerekir |
| **Güvenlik** | Bize bağlı: şifre saklama, deneme sınırı, sızmış şifre kontrolü | İyi: tek kullanımlık, kısa süreli bağlantı. E-posta hesabı ele geçerse risk | İyi: şifreyi Google korur. Google hesabı ele geçerse risk |
| **KVKK açısından** | E-posta + şifre özeti saklanır; korunacak veri en fazla burada | E-posta saklanır; e-posta servisi yeni bir alıcı olur | Ad, e-posta, Google kimlik no saklanır; Google bu amaçla da alıcı olur |
| **Ücretsiz mi?** | Yazılım ücretsiz; şifre sıfırlama için e-posta servisi gerekir | E-posta servisinin ücretsiz katmanı pilot için yeterli görünüyor | Ücret bilgisine rastlanmadı; **resmî olarak doğrulanamadı** |
| **Flask'ta yapımı** | Werkzeug (Flask ile kurulu) + Flask-Login | `itsdangerous` (Flask ile kurulu) + e-posta servisi + Flask-Login | Authlib + Flask-Login |
| **İş yükü (tahmin)** | Yüksek: kayıt, giriş, doğrulama, sıfırlama | Orta: bağlantı gönderme ve doğrulama | Düşük–orta: yönlendirme ve geri dönüş |

## Bulgular

### 1. E-posta + şifre

- Şifreler düz metin saklanmaz; Argon2id, bcrypt veya PBKDF2 gibi yavaş yöntemlerle ve her şifreye ayrı bir "tuz" eklenerek özetlenir. ([OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html))
- Werkzeug'un `generate_password_hash` işlevi varsayılan olarak `scrypt` kullanıyor; bunun için yeni paket gerekmiyor. ([Werkzeug](https://werkzeug.palletsprojects.com/en/stable/utils/))
- Yaygın ve sızmış şifreler engellenmeli; hata mesajı hesabın var olup olmadığını belli etmemeli. ([OWASP Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html))
- Şifre sıfırlama kodu rastgele, tek kullanımlık ve süreli olmalı. ([OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)) Sıfırlama e-postası için bu yöntem de e-posta servisi ister.

### 2. E-postaya giriş bağlantısı

- `itsdangerous` süreli ve imzalı bağlantı üretebiliyor. ([itsdangerous](https://itsdangerous.palletsprojects.com/en/stable/timed/)) İmza tek başına bağlantıyı **tek kullanımlık** yapmaz; kullanılan bağlantı veritabanında işaretlenmeli.
- OWASP'ın şifre sıfırlama kuralları buraya da uyarlanabilir: tek kullanımlık, süreli ve her durumda aynı mesaj. Önerimiz 15 dakika geçerlilik, IP ve e-posta başına gönderim sınırı.
- Resend'in ücretsiz katmanı ayda 3.000, günde 100 e-posta. ([Resend fiyatları](https://resend.com/pricing)) Pilot için yeterli görünüyor.

### 3. Google ile giriş

- Kullanıcıyı ayırt etmek için e-posta değil, Google'ın verdiği `sub` değeri kullanılmalı. ([Google, kimlik doğrulama](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token))
- Sahte istekleri önlemek için `state` değeri üretilip dönüşte kontrol edilmeli. ([Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect)) Authlib'in Flask belgelerinde hazır Google örneği var. ([Authlib](https://docs.authlib.org/en/stable/oauth2/client/web/flask.html))
- Yalnızca ad, e-posta ve profil istenirse kullanıcılar uyarı görmüyor, test listesine eklenmeleri de gerekmiyor. Uygulama adı ve logosunun giriş ekranında görünmesi için doğrulama gerekebiliyor. ([Google Cloud yardım](https://support.google.com/cloud/answer/15549945))
- Bu giriş, **Google yorumlarına erişim vermez.** O ayrı bir izin ve başvuru istiyor (bkz. [hafta-01-google-api.md](hafta-01-google-api.md)).

### 4. Hangi yöntem seçilirse seçilsin gerekenler

- **Aydınlatma:** Yeni veriler ve yeni alıcılar, toplamaya başlamadan önce [KVKK metnine](../yasal/kvkk-aydinlatma-metni.md) eklenmeli. ([KVKK m. 10](https://www.mevzuat.gov.tr/mevzuatmetin/1.5.6698.pdf))
- **Yurt dışına aktarım:** Google ve yurt dışındaki bir e-posta servisi için m. 9'daki yollardan biri gerekir. ([KVKK m. 9](https://www.mevzuat.gov.tr/mevzuatmetin/1.5.6698.pdf))
- **Oturum:** Tarayıcı depolaması yerine `HttpOnly`, `Secure`, `SameSite` işaretli çerez önerilir; [yerel depolama metni](../yasal/yerel-depolama.md) buna göre güncellenmeli.
- **Hesap silme** düğmesi ilk sürümden itibaren bulunsun.
- **Yetki kontrolü:** Verinin giriş yapan işletmeye ait olduğu her istekte sunucuda kontrol edilmeli. Hesap gelince demo PIN'i kaldırılmalı.

## Emin olunamayanlar

- Google ile girişin ücretsiz olduğunu açıkça yazan resmî bir sayfa bulunamadı: **doğrulanamadı**.
- Resend'in kayıtta kart isteyip istemediği: **doğrulanamadı**.
- Hedef kafe sahiplerinin kaçının Google hesabı kullandığı bilinmiyor; pilot kafeye sorulabilir.
- İş yükü ve kolaylık satırları ölçüm değil, değerlendirmedir.

## Öneriler

1. 3. haftada Google ile giriş + `HttpOnly` oturum çerezi yapılsın; yalnızca `openid email profile` istensin.
2. Alan adı hazır olunca e-posta bağlantısı eklensin.
3. `User` tablosuna `google_sub` eklensin, `password_hash` isteğe bağlı yapılsın, QR sayfaları kullanıcıya bağlansın.
4. İlk girişte "Bu tarayıcıdaki yorumları hesabıma aktar" adımı olsun.
5. Kayıt ekranında kullanım koşulları onayı ve ondan ayrı bir KVKK aydınlatma bağlantısı bulunsun.

## Kaynaklar (erişim: 18.12.2026)

- [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) · [Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) · [Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- [Werkzeug](https://werkzeug.palletsprojects.com/en/stable/utils/) · [itsdangerous](https://itsdangerous.palletsprojects.com/en/stable/timed/) · [Flask-Login](https://flask-login.readthedocs.io/en/latest/) · [Authlib](https://docs.authlib.org/en/stable/oauth2/client/web/flask.html)
- [Google kimlik doğrulama](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token) · [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) · [Google Cloud yayın durumu](https://support.google.com/cloud/answer/15549945)
- [Resend fiyatları](https://resend.com/pricing)
- [6698 sayılı Kanun](https://www.mevzuat.gov.tr/mevzuatmetin/1.5.6698.pdf)

Kullanılan araç: Claude Code
