/**
 * Yasal sayfaların metinleri.
 *
 * ŞU AN YER TUTUCU: Kesin metinler Sude'nin araştırmasıyla docs/yasal/ altına gelecek (#29)
 * ve buraya aktarılacak. Buradaki taslak yalnızca uygulamanın bugün gerçekten yaptığını anlatır;
 * şirket unvanı, adres gibi bilinmeyen bilgiler [köşeli parantez] ile işaretlidir.
 *
 * Biçim: her sayfa { hash, title, short, updated, intro, sections: [{ heading, paragraphs?, items? }] }
 */

export const LEGAL_DRAFT = true; // Kesin metinler gelince false yapın: sayfadaki "taslak" uyarısı kalkar

export const LEGAL_PAGES = [
  {
    hash: '#gizlilik',
    title: 'Gizlilik politikası',
    short: 'Gizlilik',
    updated: 'Aralık 2026',
    intro:
      'Bu sayfa, Mekanly’yi kullanırken hangi bilgilerin toplandığını, ne için kullanıldığını ve nasıl korunduğunu anlatır.',
    sections: [
      {
        heading: 'Hangi bilgileri topluyoruz?',
        items: [
          'İşletme bilgileri: işletme adı, türü ve isterseniz Google’daki kaydı.',
          'Panele eklediğiniz müşteri yorumları ve puanlar.',
          'QR formundan gelen geri bildirimler: puan, yorum metni ve isteğe bağlı olarak müşterinin adı.',
          'Görünüm tercihiniz (açık / koyu) ve oturum bilginiz; bunlar yalnızca kendi tarayıcınızda tutulur.',
        ],
      },
      {
        heading: 'Bu bilgileri ne için kullanıyoruz?',
        items: [
          'Yorumlarınızı inceleyip memnuniyet puanı, konu puanları ve öneriler hazırlamak için.',
          'İsteğiniz üzerine yorumlara yanıt taslağı hazırlamak için.',
          'QR geri bildirimlerini yalnızca ilgili işletmeye iletmek için.',
        ],
      },
      {
        heading: 'Kimlerle paylaşıyoruz?',
        paragraphs: [
          'Bilgilerinizi satmıyoruz ve reklam için kullanmıyoruz. Hizmeti sunabilmek için şu hizmet sağlayıcılardan yararlanıyoruz: Google Cloud (sunucu), Google Haritalar (işletme bilgisi ve puanı) ve Google Gemini (yorum analizi ve yanıt taslağı). Bu sağlayıcılara yalnızca ilgili özelliğin çalışması için gereken bilgi gönderilir.',
        ],
      },
      {
        heading: 'QR geri bildirimi ve IP adresi',
        paragraphs: [
          'QR formunu kötüye kullanıma karşı korumak için gönderimin geldiği IP adresi kısa bir süre (en fazla bir saat) yalnızca sunucu belleğinde tutulur. IP adresi veritabanına kaydedilmez ve yorumla ilişkilendirilmez.',
        ],
      },
      {
        heading: 'Haklarınız ve iletişim',
        paragraphs: [
          'Bilgilerinizin silinmesini veya size ait bilgilerin bir kopyasını isteyebilirsiniz. Bunun için alt bilgideki iletişim adresinden bize yazın.',
        ],
      },
    ],
  },
  {
    hash: '#kvkk',
    title: 'KVKK aydınlatma metni',
    short: 'KVKK',
    updated: 'Aralık 2026',
    intro:
      '6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında, kişisel verilerinizin nasıl işlendiğini bu metinle bilginize sunarız.',
    sections: [
      {
        heading: 'Veri sorumlusu',
        paragraphs: ['[Şirket unvanı ve adresi — yasal metinler tamamlanınca eklenecek]'],
      },
      {
        heading: 'İşlenen kişisel veriler',
        items: [
          'İşletme yetkilisi: işletme adı ve hesap bilgileri.',
          'QR formuyla yorum bırakan müşteri: puan, yorum metni ve isteğe bağlı ad.',
        ],
      },
      {
        heading: 'İşleme amacı ve hukuki sebebi',
        paragraphs: [
          'Veriler; yorum analizi hizmetinin sunulması, geri bildirimlerin ilgili işletmeye iletilmesi ve hizmetin güvenliğinin sağlanması amacıyla, KVKK madde 5’teki “sözleşmenin kurulması ve ifası” ile “meşru menfaat” sebeplerine dayanarak işlenir.',
        ],
      },
      {
        heading: 'Aktarım',
        paragraphs: [
          'Veriler, hizmetin altyapısını sağlayan Google Cloud ve Google Gemini gibi hizmet sağlayıcılara, yalnızca hizmetin sunulması için gereken ölçüde aktarılabilir. Bu sağlayıcıların sunucuları yurt dışında bulunabilir.',
        ],
      },
      {
        heading: 'Haklarınız (KVKK madde 11)',
        items: [
          'Kişisel verinizin işlenip işlenmediğini öğrenme ve bilgi isteme,',
          'Eksik veya yanlış işlenmişse düzeltilmesini isteme,',
          'Silinmesini veya yok edilmesini isteme,',
          'Zarara uğramanız hâlinde zararın giderilmesini talep etme.',
        ],
      },
      {
        heading: 'Başvuru',
        paragraphs: ['Taleplerinizi alt bilgideki iletişim adresine yazılı olarak iletebilirsiniz.'],
      },
    ],
  },
  {
    hash: '#kosullar',
    title: 'Kullanım koşulları',
    short: 'Koşullar',
    updated: 'Aralık 2026',
    intro: 'Mekanly’yi kullanarak aşağıdaki koşulları kabul etmiş olursunuz.',
    sections: [
      {
        heading: 'Hizmet',
        paragraphs: [
          'Mekanly, kafe ve restoranların müşteri yorumlarını incelemesine, yanıt taslağı hazırlamasına ve QR kodla geri bildirim toplamasına yardımcı olan bir yazılımdır. Hizmet şu an erken erişim aşamasındadır ve ücretsizdir.',
        ],
      },
      {
        heading: 'Sizin sorumluluklarınız',
        items: [
          'Panele yalnızca kendi işletmenize ait ve paylaşma hakkınız olan yorumları ekleyin.',
          'QR formunu müşterilerinizi yanıltacak şekilde kullanmayın.',
          'Yapay zekâ ile hazırlanan yanıt taslaklarını yayınlamadan önce okuyup kontrol edin.',
        ],
      },
      {
        heading: 'Sonuçlar hakkında',
        paragraphs: [
          'Memnuniyet puanı, konu puanları ve öneriler otomatik olarak hazırlanır ve hata içerebilir. Önemli kararlarınızda tek kaynak olarak kullanmayın.',
        ],
      },
      {
        heading: 'Değişiklikler',
        paragraphs: [
          'Bu koşulları zaman zaman güncelleyebiliriz. Önemli bir değişiklik olursa sitede duyururuz.',
        ],
      },
    ],
  },
];

export const legalPageFor = (hash) => LEGAL_PAGES.find((p) => p.hash === hash) || null;
