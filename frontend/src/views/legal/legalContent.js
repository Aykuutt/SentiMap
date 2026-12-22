/**
 * Yasal sayfaların metinleri. Kaynak: docs/yasal/ (hazırlayan Sude, #29).
 * Metin değişecekse önce docs/yasal/ güncellenir, sonra buraya aynısı aktarılır.
 * Oradaki "Ekip notları" ve kaynaklar yayınlanmaz.
 *
 * [Köşeli parantez] içindeki yerler yönetici kararını bekliyor (bkz. docs/yasal/README.md).
 *
 * Biçim: her sayfa { hash, title, short, updated, blocks }. Blok türleri: h2, h3, p, list, table.
 * Metin içinde **kalın**, `kod` ve [bağlantı](adres) kullanılabilir.
 */

// Köşeli parantezler dolana ve hukuk uzmanı onaylayana kadar true kalmalı: sayfada "taslak" uyarısı gösterir
export const LEGAL_DRAFT = true;

export const LEGAL_PAGES = [
  {
    hash: '#gizlilik',
    title: 'Gizlilik politikası',
    short: 'Gizlilik',
    updated: '[yayın tarihi]',
    blocks: [
      { p: 'Bu sayfa, Mekanly’yi kullanırken hangi bilgilerin toplandığını, nerede tutulduğunu ve kimlerle paylaşıldığını anlatır. Haklarınız için [KVKK aydınlatma metnine](#kvkk) bakın.' },
      { h2: 'Kısaca' },
      { list: [
        'Bilgilerinizi satmıyoruz, sitede reklam göstermiyoruz.',
        'QR yorumları sunucumuzda, panele yapıştırdığınız yorumlar kendi tarayıcınızda saklanır.',
        'Yorumları incelemek ve yanıt taslağı hazırlamak için Google’ın hizmetlerinden yararlanıyoruz.',
      ] },
      { h2: 'Hangi bilgileri topluyoruz, nerede tutuyoruz?' },
      { table: {
        head: ['Bilgi', 'Nerede saklanır'],
        rows: [
          ['İşletme adı, türü, varsa Google kayıt numarası', 'Tarayıcınızda; QR kodu oluşturduğunuzda sunucumuzda da'],
          ['Panele yapıştırdığınız yorumlar', 'Tarayıcınızda. İncelenmek üzere sunucumuza gönderilir ama veritabanımıza kaydedilmez'],
          ['QR formundan gelen puan, yorum, isteğe bağlı ad ve tarih', 'Sunucumuzda'],
          ['QR formunu gönderenin IP adresi', 'Yalnızca sunucu belleğinde, geçici olarak; veritabanına yazılmaz'],
          ['Gezgin panelinde yazdığınız ad ve isteğe bağlı e-posta', 'Yalnızca tarayıcınızda'],
          ['Gezi tercihleriniz, planınız ve asistanla yazışmanız', 'Tarayıcınızda. Plan hazırlanırken sunucumuza gönderilir ama veritabanımıza kaydedilmez'],
          ['Kaydettiğiniz mekânlar, tema tercihiniz', 'Yalnızca tarayıcınızda'],
        ],
      } },
      { p: 'Kart bilgisi veya cihazınızın konum bilgisini istemiyoruz. Tarayıcınızda tutulanların ayrıntısı için [yerel depolama bilgisine](#yerel-depolama) bakın.' },
      { h2: 'Ne için kullanıyoruz?' },
      { list: [
        'Yorumları inceleyip konu puanları, haftalık özet ve öneriler hazırlamak,',
        'İstediğinizde bir yoruma yanıt taslağı yazmak,',
        'QR yorumlarını ilgili işletmeye iletmek,',
        'Gezi planı hazırlamak,',
        'QR formunu art arda gönderimlere karşı korumak.',
      ] },
      { h2: 'Ne kadar süre tutuyoruz?' },
      { list: [
        '**QR yorumları ve QR sayfası:** [saklama süresi, ör. 24 ay] boyunca ya da silinmesi istenene kadar.',
        '**Tarayıcınızdaki bilgiler:** siz silene kadar. Çıkış yapmak bunların hepsini silmez.',
        '**IP adresi:** kalıcı olarak saklanmaz; bellek temizlendiğinde veya sunucu yeniden başladığında silinir.',
      ] },
      { h2: 'Kimlerle paylaşıyoruz?' },
      { table: {
        head: ['Kim', 'Ne gider', 'Ne zaman'],
        rows: [
          ['**[Sunucu sağlayıcısı]**', 'Sunucumuzdaki veriler', 'Siteyi kullandığınızda'],
          ['**Google Haritalar (Places)**', 'Arama metni, işletmenin kayıt numarası, konum', 'İşletme aradığınızda, Google’a kayıtlı işletmenizin panelini açtığınızda, rakiplere veya mekânlara baktığınızda'],
          ['**Google Gemini (yapay zekâ)**', 'İşletme adı, yorum metinleri, puanlar; yanıt taslağında müşterinin adı; gezi planında tercihleriniz ve yazdığınız mesajlar', 'Yorumlar incelenirken, yanıt taslağı veya gezi planı istediğinizde'],
          ['**Google Fonts**', 'IP adresiniz ve tarayıcı bilginiz', 'Sayfanın yazı tipi yüklenirken'],
          ['**Google (işletme ve mekân fotoğrafları)**', 'IP adresiniz ve tarayıcı bilginiz', 'Google’dan gelen bir fotoğraf gösterildiğinde'],
          ['**OpenStreetMap**', 'IP adresiniz, tarayıcı bilginiz ve baktığınız harita bölgesi', 'Harita açıldığında'],
          ['**WhatsApp**', 'Paylaştığınız metin', 'Yalnızca WhatsApp düğmesine bastığınızda'],
        ],
      } },
      { p: 'Bu hizmetlerin sunucuları yurt dışında olabilir. Google’ın bilgileri nasıl kullandığını [Google Gizlilik Politikası](https://policies.google.com/privacy), OpenStreetMap’inkini [OSMF Gizlilik Politikası](https://osmfoundation.org/wiki/Privacy_Policy) anlatır. Mekanly’deki Google Haritalar özelliklerini kullandığınızda Google’ın politikası da geçerlidir.' },
      { p: 'Yasal olarak zorunlu olduğumuzda bilgileri yetkili kurumlarla paylaşabiliriz.' },
      { h2: 'Nasıl koruyoruz?' },
      { list: [
        'QR yorumlarını panelden okumak için işletmeye özel gizli bir anahtar gerekir. Bu anahtar, QR kodunu oluşturduğunuz tarayıcıda saklanır.',
        'Google hizmetlerinin erişim anahtarları yalnızca sunucumuzda durur, tarayıcınıza gönderilmez.',
        '**Ortak bir bilgisayar kullanıyorsanız dikkat:** panele eklediğiniz yorumlar ve QR anahtarı çıkış yapsanız da o tarayıcıda kalır. İşiniz bitince sitenin tarayıcı verilerini silin. QR anahtarı da silineceği için eski QR yorumlarınıza o panelden bir daha ulaşamazsınız.',
      ] },
      { h2: 'Bilgilerinizi nasıl sildirirsiniz?' },
      { p: 'Tarayıcınızdakileri tarayıcı ayarlarından kendiniz silebilirsiniz. Sunucumuzdaki QR yorumları için [iletişim e-postası] adresine yazın.' },
      { h2: 'Değişiklikler' },
      { p: 'Bu politikayı güncellersek yeni hâlini bu sayfada, güncelleme tarihiyle yayınlarız.' },
    ],
  },
  {
    hash: '#kvkk',
    title: 'KVKK aydınlatma metni',
    short: 'KVKK',
    updated: '[yayın tarihi]',
    blocks: [
      { p: 'Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) gereği kişisel verilerinizin nasıl işlendiğini anlatır. İki bölümden oluşur:' },
      { list: [
        '**A bölümü:** Mekanly’yi kullanan işletme sahipleri ve yetkilileri',
        '**B bölümü:** Masadaki QR kodu okutup yorum bırakan müşteriler',
      ] },
      { h2: 'A. İşletme sahipleri ve yetkilileri' },
      { h3: 'Veri sorumlusu kim?' },
      { p: '[Şirket unvanı veya ad soyad], [adres], [iletişim e-postası] ("Mekanly").' },
      { h3: 'Hangi verilerinizi, neden işliyoruz?' },
      { table: {
        head: ['Veri', 'Ne için', 'Hukuki sebep'],
        rows: [
          ['İşletmenizin adı, türü ve varsa Google’daki kayıt numarası', 'Panelinizi açmak, QR sayfanızı oluşturmak', 'Sözleşmenin kurulması veya ifası (KVKK m. 5/2-c)'],
          ['İşletme ararken yazdığınız ad ve şehir', 'İşletmenizi Google’da bulmak', 'Sözleşmenin kurulması veya ifası (m. 5/2-c)'],
          ['Panele yapıştırdığınız yorumlar (içinde müşteri adı geçebilir)', 'Yorumları incelemek, öneri ve yanıt taslağı hazırlamak', 'Meşru menfaat (m. 5/2-f)'],
        ],
      } },
      { p: 'İşletme adınız sizi belirli bir kişi olarak tanıtıyorsa (örneğin şahıs işletmelerinde) kişisel veri sayılabilir.' },
      { h3: 'Verilerinizi nasıl topluyoruz?' },
      { p: 'Siteye yazdığınız veya yapıştırdığınız bilgilerden, elektronik ortamda ve otomatik yolla. Google’da kayıtlı bir işletme seçerseniz işletme bilgileri ve herkese açık yorumlar Google’dan gelir.' },
      { h3: 'Kimlere aktarıyoruz?' },
      { table: {
        head: ['Alıcı', 'Ne aktarılır', 'Neden'],
        rows: [
          ['[Sunucu sağlayıcısı]', 'Sunucuda saklanan ve işlenen veriler', 'Sitenin çalışması'],
          ['Google (Haritalar / Places)', 'Arama metni, işletmenin kayıt numarası ve konumu', 'İşletme bilgisi, yorumlar ve rakip sıralaması'],
          ['Google (Gemini yapay zekâ)', 'İşletme adı, yorum metinleri ve puanlar; yanıt taslağı istediğinizde müşterinin adı', 'Öneri ve yanıt taslağı hazırlamak'],
          ['Google (yazı tipi ve işletme fotoğrafı)', 'IP adresiniz ve tarayıcı bilginiz', 'Tarayıcınız yazı tipini ve fotoğrafları doğrudan Google’dan yükler'],
        ],
      } },
      { p: 'Google’ın sunucuları yurt dışında olabilir. Yurt dışına aktarım KVKK’nın 9. maddesine göre yapılır: [uygulanacak güvence, ör. standart sözleşme].' },
      { h2: 'B. QR koduyla yorum bırakan müşteriler' },
      { h3: 'Veri sorumlusu kim?' },
      { p: 'Yorum bıraktığınız işletme. İşletmenin adı formun üstünde yazar. Mekanly, bu formu ve yorumların saklandığı sistemi işletme adına çalıştırır.' },
      { h3: 'Hangi verileriniz, neden işleniyor?' },
      { table: {
        head: ['Veri', 'Ne için', 'Hukuki sebep'],
        rows: [
          ['Puanınız ve yazdıysanız yorumunuz', 'İşletmenin hizmetini değerlendirmesi ve iyileştirmesi', 'Meşru menfaat (KVKK m. 5/2-f)'],
          ['Yazdıysanız adınız', 'İşletmenin size adınızla yanıt hazırlayabilmesi', 'Meşru menfaat (m. 5/2-f)'],
          ['Gönderim tarihi', 'Haftalık karşılaştırma', 'Meşru menfaat (m. 5/2-f)'],
          ['IP adresiniz', 'Art arda gönderimi (spam) engellemek', 'Meşru menfaat (m. 5/2-f)'],
        ],
      } },
      { list: [
        'Adınızı ve yorumunuzu yazmak zorunda değilsiniz; yalnızca puan vermeniz yeterli.',
        'IP adresiniz veritabanına yazılmaz ve yorumunuzla eşleştirilmez. Yalnızca gönderim sayısını sınırlamak için geçici olarak sunucu belleğinde tutulur.',
        'Lütfen yorumunuza sağlık bilgisi, telefon numarası veya başka kişilerin adı gibi özel bilgiler yazmayın.',
      ] },
      { h3: 'Verileriniz nasıl toplanıyor?' },
      { p: 'QR koduyla açılan formu doldurmanızla, elektronik ortamda ve otomatik yolla.' },
      { h3: 'Kimlere aktarılıyor?' },
      { list: [
        '**Yorum bıraktığınız işletmeye.** Yorumunuz Mekanly’de herkese açık yayınlanmaz.',
        '**[Sunucu sağlayıcısına]**, saklanması için.',
        '**Google’a (Gemini yapay zekâ)**, işletmeye öneri ve yanıt taslağı hazırlamak için: yorum metniniz ve puanınız; işletme size yanıt hazırlatırsa yazdığınız ad da.',
        '**Google’a (yazı tipi)**: form açılırken tarayıcınız yazı tipini doğrudan Google’dan yükler; bu sırada IP adresiniz ve tarayıcı bilginiz Google’a iletilir.',
      ] },
      { p: 'Google’ın sunucuları yurt dışında olabilir. Yurt dışına aktarım KVKK’nın 9. maddesine göre yapılır: [uygulanacak güvence, ör. standart sözleşme].' },
      { h2: 'Haklarınız (iki bölüm için de geçerli)' },
      { p: 'KVKK’nın 11. maddesine göre şunları isteyebilirsiniz:' },
      { list: [
        'Kişisel verinizin işlenip işlenmediğini öğrenmek,',
        'İşlendiyse bununla ilgili bilgi almak,',
        'Ne amaçla işlendiğini ve amacına uygun kullanılıp kullanılmadığını öğrenmek,',
        'Yurt içinde veya yurt dışında kimlere aktarıldığını bilmek,',
        'Eksik veya yanlış işlendiyse düzeltilmesini istemek,',
        'Kanundaki şartlar oluştuğunda silinmesini veya yok edilmesini istemek,',
        'Düzeltme ve silme işlemlerinin, verinin aktarıldığı kişilere bildirilmesini istemek,',
        'Yalnızca otomatik sistemlerle yapılan analiz sonucunda aleyhinize çıkan bir sonuca itiraz etmek,',
        'Kanuna aykırı işleme yüzünden zarara uğradıysanız zararınızın giderilmesini istemek.',
      ] },
      { h2: 'Nasıl başvurursunuz?' },
      { p: 'Başvurunuzu yazılı olarak [adres] adresine ya da kanunun izin verdiği diğer yollarla [KEP adresi / iletişim e-postası] adresine iletebilirsiniz. QR yorumları için doğrudan işletmeye de başvurabilirsiniz. Silme taleplerinde yorumunuzu bulabilmemiz için işletmenin adını, yaklaşık tarihi ve yorumunuzun içeriğini yazmanız yardımcı olur.' },
      { p: 'Başvurunuz en geç **30 gün** içinde, kural olarak ücretsiz sonuçlandırılır. Yanıt alamazsanız veya yanıtı yeterli bulmazsanız Kişisel Verileri Koruma Kuruluna şikâyette bulunabilirsiniz.' },
    ],
  },
  {
    hash: '#kosullar',
    title: 'Kullanım koşulları',
    short: 'Koşullar',
    updated: '[yayın tarihi]',
    blocks: [
      { p: 'Bu koşullar, Mekanly’yi kullanan siz ile hizmeti sunan [şirket unvanı veya ad soyad] arasında geçerlidir. Mekanly’yi kullanmaya başlamadan önce lütfen okuyun.' },
      { h2: '1. Mekanly ne yapar?' },
      { p: 'Mekanly, kafe ve restoranların müşteri yorumlarını incelemesine, yanıt taslağı hazırlamasına ve QR kodla geri bildirim toplamasına yardımcı olur. Gezginler için gezi planlama ve mekân keşfi bölümü de vardır. Bazı özellikler Google hizmetlerine bağlıdır ve her zaman açık olmayabilir.' },
      { h2: '2. Erken erişim' },
      { list: [
        'Mekanly erken erişim aşamasındadır. Özellikler değişebilir, eksikler ve hatalar olabilir, hizmet zaman zaman kesilebilir.',
        'Henüz size özel şifreli bir hesap yoktur. Panele eklediğiniz yorumlar kullandığınız tarayıcıda saklanır; başka cihazdan görünmez ve tarayıcı verilerini silerseniz kaybolur. Önemli bilgilerinizin kopyasını saklayın.',
      ] },
      { h2: '3. Ücret' },
      { p: 'Erken erişim döneminde tüm özellikler ücretsizdir, kart bilgisi istemiyoruz. Ücretli plana geçmeden önce size haber veririz; siz onaylamadan hiçbir ücret alınmaz.' },
      { h2: '4. Sizin sorumluluklarınız' },
      { list: [
        'Mekanly’yi yalnızca kendi işletmeniz veya yetkili olduğunuz işletme için kullanın.',
        'Panele yalnızca kullanma hakkınız olan yorumları ekleyin. Yorumlarda gereksiz kişisel bilgi varsa eklemeden önce çıkarın.',
        'QR formunu müşterilerinizi yanıltacak biçimde kullanmayın, kendi işletmenize sahte yorum yazmayın.',
        'QR yorumlarını yalnızca hizmetinizi değerlendirmek ve müşterinize yanıt vermek için kullanın. Müşterilerinizin kişisel verileriyle ilgili KVKK yükümlülükleriniz devam eder.',
        'Siteyi bozmaya, aşırı yüklemeye veya başkasının verisine ulaşmaya çalışmayın.',
      ] },
      { h2: '5. Yapay zekâ ve otomatik sonuçlar' },
      { p: 'Puanlar, öneriler, yanıt taslakları ve gezi planları otomatik hazırlanır ve **hatalı olabilir**. Yanıt taslaklarını paylaşmadan önce okuyup düzeltin; Mekanly sizin adınıza hiçbir yerde yanıt yayınlamaz. Gezi planındaki adres, saat ve ücretleri yola çıkmadan kontrol edin. Önemli kararlarınızı yalnızca bu sonuçlara dayandırmayın.' },
      { h2: '6. İçerik kimin?' },
      { p: 'Eklediğiniz yorumlar ve işletme bilgileri bizim olmaz. Bunları yalnızca size hizmet sunmak için kullanırız. Mekanly’nin adı, tasarımı ve yazılımıyla ilgili haklar [şirket unvanı veya ad soyad] üzerindedir.' },
      { h2: '7. Google hizmetleri' },
      { p: 'İşletme arama, Google yorumları ve rakip sıralaması Google Haritalar’dan yararlanır. Bu özellikleri kullandığınızda [Google Haritalar Ek Hizmet Koşulları](https://maps.google.com/help/terms_maps/) ve [Google Gizlilik Politikası](https://policies.google.com/privacy) da geçerlidir. Mekanly, Google’a ait veya Google tarafından onaylanmış bir ürün değildir.' },
      { h2: '8. Sorumluluğumuzun sınırı' },
      { p: 'Hizmeti özenle sunmaya çalışırız, ancak erken erişim döneminde kesintisiz veya hatasız çalışacağına söz veremeyiz. Kanunun izin verdiği ölçüde; tarayıcı verilerinin silinmesinden, Google gibi üçüncü taraf hizmetlerdeki kesintilerden ve kontrol edilmeden kullanılan otomatik sonuçlardan doğan zararlardan sorumlu değiliz. Kastımızdan veya ağır kusurumuzdan doğan sorumluluğumuz ve kanundan doğan haklarınız saklıdır.' },
      { h2: '9. Kullanımı bırakmak' },
      { p: 'Mekanly’yi istediğiniz zaman bırakabilirsiniz. Sunucumuzdaki QR yorumlarının silinmesi için [iletişim e-postası] adresine yazın. Bu koşullara aykırı kullanımda erişimi durdurabiliriz.' },
      { h2: '10. Değişiklikler' },
      { p: 'Koşulları güncellersek yeni hâlini bu sayfada, tarihiyle yayınlarız. Önemli değişiklikleri sitede ayrıca duyururuz.' },
      { h2: '11. Uygulanacak hukuk ve iletişim' },
      { p: 'Bu koşullara Türkiye Cumhuriyeti hukuku uygulanır. Sorularınız için: [iletişim e-postası].' },
    ],
  },
  {
    hash: '#yerel-depolama',
    title: 'Çerez ve yerel depolama bilgisi',
    short: 'Yerel depolama',
    updated: '[yayın tarihi]',
    blocks: [
      { p: 'Mekanly **çerez kullanmaz**; reklam veya ziyaretçi takibi yapan bir araç da yoktur. Bunun yerine bazı bilgileri tarayıcınızın "yerel depolama" alanında tutar. Yerel depolama, sitenin kendi cihazınızda sakladığı küçük notlar gibidir; siz silene kadar kalır.' },
      { h2: 'Tarayıcınızda neler tutuluyor?' },
      { table: {
        head: ['Ne', 'Ne işe yarar', 'Kayıt adı'],
        rows: [
          ['Oturum bilginiz (adınız veya işletme adınız, yazdıysanız e-postanız)', 'Siteyi yeniden açtığınızda panelinizin gelmesi', '`sentimap_user`, `sentimap_token`'],
          ['Panele yapıştırdığınız yorumlar', 'Yorumlarınızın kaybolmaması', '`sentimap_manual_reviews::…`'],
          ['QR sayfanızın kodu ve gizli anahtarı', 'Gelen QR yorumlarını panelinizde okuyabilmeniz', '`sentimap_feedback::…`'],
          ['Tamamladığınız yapılacaklar', 'İşaretlerinizin kalması', '`sentimap_actions_done::…`'],
          ['Kurulum adımlarını geçtiğiniz bilgisi', 'Aynı adımların tekrar çıkmaması', '`sentimap_onboarded::…`'],
          ['Gezi tercihleriniz, planınız ve son 30 mesaj', 'Planınızın kaybolmaması', '`sentimap_trip`'],
          ['Kaydettiğiniz mekânlar', 'Listenizin kalması', '`sentimap_saved_places`'],
          ['Gezgin panelinde son açtığınız bölüm', 'Kaldığınız yerden devam etmeniz', '`sentimap_customer_section`'],
          ['Açık / koyu tema tercihiniz', 'Görünümün hatırlanması', '`sentimap-theme`'],
        ],
      } },
      { p: 'Yorumlar ve gezi tercihleri gibi bazı bilgiler, ilgili özelliği kullandığınızda işlenmek üzere sunucumuza da gönderilir. Ayrıntısı [gizlilik politikasındadır](#gizlilik).' },
      { p: 'QR koduyla yorum bırakan müşterinin puanı, yorumu ve adı kendi tarayıcısında saklanmaz.' },
      { h2: 'Nasıl silersiniz?' },
      { list: [
        '**Çıkış yapmak** yalnızca oturum bilginizi siler. Yorumlarınız, QR anahtarınız ve planlarınız tarayıcıda kalır.',
        '**Hepsini silmek için** tarayıcınızın ayarlarından bu siteye ait "site verilerini" temizleyin.',
      ] },
      { p: '**Dikkat:** Temizlerseniz yapıştırdığınız yorumlar geri gelmez. QR anahtarınız da silineceği için daha önce gelen QR yorumlarına panelden ulaşamazsınız.' },
      { h2: 'Diğer siteler' },
      { p: 'Yazı tipi Google Fonts’tan, işletme fotoğrafları Google’dan, haritalar OpenStreetMap’ten yüklenir. Bu sırada tarayıcınız onlara doğrudan bağlanır ve IP adresinizi görebilirler.' },
    ],
  },
];

export const legalPageFor = (hash) => LEGAL_PAGES.find((p) => p.hash === hash) || null;
