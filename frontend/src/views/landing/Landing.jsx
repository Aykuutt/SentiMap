import { useState } from 'react';
import {
  ArrowRight, BellRing, CalendarDays, Check, MessageCircle, ChartNoAxesColumn, ChevronDown, ClipboardList, Coffee, FileText, LayoutGrid,
  ListChecks, Mail, MessageSquareReply, MessageSquareText, QrCode, Route, Sparkles, Store, Trophy, UtensilsCrossed,
} from 'lucide-react';
import { Badge, Button, IconTile, SegmentedControl, Stars } from '../../ui/ui';
import { cx } from '../../ui/cx';
import { Logo } from '../../ui/Brand';
import { ThemeSwitch } from '../../ui/ThemeSwitch';
import { LEGAL_PAGES } from '../legal/legalContent';

/* ------------------------------------------------------------------ */
/* Örnek ekranlar (panelin gerçek bileşenlerine benzer, örnek veriyle)  */
/* ------------------------------------------------------------------ */
const MiniBar = ({ value }) => (
  <span className="block h-1.5 overflow-hidden rounded-full bg-viz-track">
    <span className="block h-full rounded-full" style={{ width: `${value}%`, background: 'var(--viz-pos)' }} />
  </span>
);

const ScreenAnalysis = () => (
  <div className="space-y-3">
    <div className="card hero-surface p-4" style={{ '--hero-a': 'var(--sys-green)', '--hero-b': 'var(--sys-teal)' }}>
      <p className="text-[11px] text-label-2">Memnuniyet puanı</p>
      <p className="text-[34px] font-bold leading-none tracking-[-0.03em] text-label">
        78 <span className="text-[13px] font-medium text-label-3">/ 100</span>
      </p>
      <p className="mt-1.5 text-[11px] text-label-2">128 yorum · %68 olumlu</p>
      <div className="mt-2.5 flex h-2 overflow-hidden rounded-full">
        <span style={{ width: '68%', background: 'var(--viz-pos)' }} />
        <span style={{ width: '14%', background: 'var(--viz-neu)' }} />
        <span style={{ width: '18%', background: 'var(--viz-neg)' }} />
      </div>
    </div>
    <div className="grid grid-cols-3 gap-2.5">
      {[['Google puanı', '4,5'], ['Yorum', '128'], ['Olumsuz', '17']].map(([l, v]) => (
        <div key={l} className="card px-3 py-2.5">
          <p className="text-[10px] text-label-2">{l}</p>
          <p className="text-[18px] font-semibold text-label">{v}</p>
        </div>
      ))}
    </div>
  </div>
);

const ScreenAspects = () => (
  <div className="card space-y-3 p-4">
    <p className="text-[12px] font-semibold text-label">Konulara göre</p>
    {[['Lezzet', 86], ['Servis', 52, true], ['Fiyat', 69], ['Temizlik', 78], ['Ortam', 89]].map(([l, v, weak]) => (
      <div key={l} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-2.5">
        <span className="text-[11px] text-label">{l}</span>
        <MiniBar value={v} />
        <span className="flex items-center gap-1.5">
          {weak && <span className="rounded-full bg-[color-mix(in_srgb,var(--ui-orange)_14%,transparent)] px-1.5 text-[9px] font-medium text-caution">Öncelik</span>}
          <span className="w-6 text-right text-[11px] font-semibold text-label">{(v / 10).toFixed(1).replace('.', ',')}</span>
        </span>
      </div>
    ))}
  </div>
);

const ScreenReply = () => (
  <div className="space-y-2.5">
    <div className="card p-3.5">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold text-label">Emre</span>
        <Stars value={2} size={10} />
      </div>
      <p className="mt-1 text-[11px] leading-snug text-label-2">Sipariş geç geldi, çay soğuktu. Garson da ilgisizdi.</p>
    </div>
    <div className="card border border-[color-mix(in_srgb,var(--ui-tint)_30%,transparent)] p-3.5">
      <p className="flex items-center gap-1 text-[10px] font-semibold text-tint">
        <Sparkles size={11} aria-hidden="true" /> Yanıt taslağı
      </p>
      <p className="mt-1 text-[11px] leading-snug text-label">
        Emre Bey, yaşadığınız gecikme için içtenlikle özür dileriz. Servis hızımızı artırmak için ekibimizle çalışıyoruz; sizi yeniden ağırlamayı çok isteriz.
      </p>
    </div>
  </div>
);

// Dekoratif QR deseni (gerçek bir kod değildir)
const QR_CELLS = '1110111010111101011001010010110111011101011000101101101111011010010111011010110010111011101111010111'.split('');
const QrArt = ({ cell = 'h-2.5 w-2.5' }) => (
  <div className="grid grid-cols-10 gap-[2px]" aria-hidden="true">
    {QR_CELLS.map((c, i) => (
      <span key={i} className={cx(cell, 'rounded-[1px]', c === '1' ? 'bg-label' : 'bg-transparent')} />
    ))}
  </div>
);

const ScreenQr = () => (
  <div className="flex items-center gap-3">
    <div className="card p-3">
      <QrArt />
      <p className="mt-2 text-center text-[10px] font-medium text-label-2">Masa 4</p>
    </div>
    <div className="min-w-0 flex-1 space-y-2">
      {[['★★★★★', 'Latte harikaydı!'], ['★★☆☆☆', 'Masa biraz kirliydi.'], ['★★★★☆', 'Hızlı servis, teşekkürler']].map(([s, t]) => (
        <div key={t} className="card px-3 py-2">
          <p className="text-[10px] text-[var(--ui-star)]">{s}</p>
          <p className="truncate text-[11px] text-label">{t}</p>
        </div>
      ))}
    </div>
  </div>
);

const ScreenRivals = () => (
  <div className="card p-3.5">
    <p className="mb-2 text-[12px] font-semibold text-label">Bölge sıralaması</p>
    {[['Kahve Durağı', '4,6', '2.310'], ['Sizin işletmeniz', '4,5', '528', true], ['Köşe Fırın', '4,3', '4.936'], ['Mavi Kapı', '4,1', '1.200']].map(([n, r, c, me], i) => (
      <div key={n} className={cx('flex items-center gap-2 rounded-md px-2 py-1.5', me && 'bg-[color-mix(in_srgb,var(--ui-tint)_10%,transparent)]')}>
        <span className="w-3 text-[11px] font-semibold text-label-3">{i + 1}</span>
        <span className={cx('flex-1 truncate text-[11px]', me ? 'font-semibold text-tint' : 'text-label')}>{n}</span>
        <span className="text-[11px] font-semibold text-label">{r}</span>
        <span className="w-10 text-right text-[10px] text-label-3">{c}</span>
      </div>
    ))}
  </div>
);

const ScreenReport = () => (
  <div className="card p-4">
    <p className="text-[10px] font-medium uppercase tracking-wide text-label-3">Bu hafta · 24 Kas – 30 Kas</p>
    <div className="mt-2 grid grid-cols-3 gap-2">
      {[['Yeni yorum', '12', '+4'], ['Ortalama', '4,3', '+0,2'], ['Olumsuz', '3', '−1']].map(([l, v, d]) => (
        <div key={l}>
          <p className="text-[10px] text-label-2">{l}</p>
          <p className="text-[18px] font-semibold text-label">{v}</p>
          <p className="text-[10px] font-medium text-positive">{d}</p>
        </div>
      ))}
    </div>
    <p className="mt-3 rounded-lg bg-control px-3 py-2 text-[11px] leading-snug text-label">
      En sık şikâyet: <b>servis hızı</b>. Yoğun saatlerde bir garson eklemeyi deneyin.
    </p>
  </div>
);

const ScreenActions = () => (
  <div className="card space-y-2.5 p-3.5">
    {[
      ['Yoğun saatlere bir garson ekleyin', 'Öncelikli', 'text-negative', false],
      ['Masa temizliğini sıklaştırın', 'Önemli', 'text-caution', false],
      ['Kahve çeşitlerini öne çıkarın', 'Güçlü yön', 'text-positive', true],
    ].map(([t, l, tone, done]) => (
      <div key={t} className="flex items-center gap-2.5">
        <span className={cx('flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px]', done ? 'border-transparent bg-[var(--ui-tint)] text-white' : 'border-separator')}>
          {done ? '✓' : ''}
        </span>
        <span className={cx('flex-1 truncate text-[11px]', done ? 'text-label-3 line-through' : 'text-label')}>{t}</span>
        <span className={cx('rounded-full bg-control px-1.5 text-[9px] font-medium', tone)}>{l}</span>
      </div>
    ))}
  </div>
);

const SHOWCASE = [
  { value: 'analysis', label: 'Analiz', screen: ScreenAnalysis, nav: 'overview', caption: 'Memnuniyet puanı ve yorum dağılımı tek bakışta.' },
  { value: 'aspects', label: 'Konular', screen: ScreenAspects, nav: 'overview', caption: 'Lezzetten temizliğe beş konu, 10 üzerinden puan.' },
  { value: 'reply', label: 'Yanıt', screen: ScreenReply, nav: 'reviews', caption: 'Her yoruma özel, işletmenizin ağzından yanıt taslağı.' },
  { value: 'qr', label: 'QR', screen: ScreenQr, nav: 'feedback', caption: 'Masadaki kodla müşteriler doğrudan size yazar.' },
  { value: 'rivals', label: 'Rakipler', screen: ScreenRivals, nav: 'competitors', caption: 'Bölgenizdeki benzer işletmeler arasındaki yeriniz.' },
  { value: 'report', label: 'Rapor', screen: ScreenReport, nav: 'actions', caption: 'Haftanın özeti ve paylaşılabilir PDF rapor.' },
];

const PREVIEW_NAV = [
  { key: 'overview', icon: LayoutGrid, color: 'blue', label: 'Genel bakış' },
  { key: 'reviews', icon: MessageSquareText, color: 'green', label: 'Yorumlar' },
  { key: 'feedback', icon: QrCode, color: 'teal', label: 'QR geri bildirimi' },
  { key: 'competitors', icon: Trophy, color: 'orange', label: 'Rakipler' },
  { key: 'actions', icon: ListChecks, color: 'purple', label: 'Yapılacaklar' },
];

/** Panel önizlemesi: yarı saydam pencere, solda gerçek paneldeki gibi kenar çubuğu */
const Preview = ({ active }) => {
  const item = SHOWCASE.find((s) => s.value === active);
  const Screen = item.screen;
  return (
    <div className="relative mx-auto w-full max-w-4xl">
      <div className="card overflow-hidden shadow-[0_40px_80px_-30px_rgba(40,30,120,0.35)] ring-1 ring-[var(--ui-separator)]">
        <div className="chrome flex items-center gap-1.5 border-b border-separator px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <span className="mx-auto rounded-md bg-control px-3 py-0.5 text-[11px] text-label-2">mekanly.app</span>
        </div>
        <div className="grid bg-canvas sm:grid-cols-[12rem_1fr]">
          <ul className="hidden space-y-0.5 border-r border-separator p-3 sm:block" aria-hidden="true">
            {PREVIEW_NAV.map((n) => (
              <li
                key={n.key}
                className={cx(
                  'flex items-center gap-2.5 rounded-[9px] px-2 py-1.5 text-[12px] font-medium text-label transition-colors duration-200',
                  n.key === item.nav && 'bg-control'
                )}
              >
                <IconTile icon={n.icon} color={n.color} size={22} />
                {n.label}
              </li>
            ))}
          </ul>
          <div key={active} id="showcase-panel" role="tabpanel" className="rise min-h-[16rem] p-4 sm:p-5">
            <Screen />
          </div>
        </div>
      </div>

      {/* Yüzen bildirimler */}
      <div className="float-a card absolute -left-6 bottom-10 hidden items-center gap-2.5 px-3.5 py-2.5 shadow-lg lg:flex">
        <IconTile icon={BellRing} color="red" size={30} />
        <span>
          <span className="block text-[12px] font-semibold text-label">Yeni olumsuz yorum</span>
          <span className="block text-[11px] text-label-2">Yanıt taslağı hazır</span>
        </span>
      </div>
      <div className="float-b card absolute -right-6 top-16 hidden items-center gap-2.5 px-3.5 py-2.5 shadow-lg lg:flex">
        <IconTile icon={CalendarDays} color="indigo" size={30} />
        <span>
          <span className="block text-[12px] font-semibold text-label">Bu hafta +4 yorum</span>
          <span className="block text-[11px] text-positive">Ortalama puan yükseldi</span>
        </span>
      </div>

      <p className="mt-4 text-center text-[14px] text-label-2">
        {item.caption} <span className="text-label-3">· Örnek veriler</span>
      </p>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* İçerik                                                               */
/* ------------------------------------------------------------------ */
const STEPS = [
  { icon: Store, title: 'İşletmenizi ekleyin', text: 'İşletme adınızı ve kategorinizi girerek saniyeler içinde panelinizi açın.' },
  { icon: QrCode, title: 'Yorumları toplayın', text: 'Mevcut yorumlarınızı ekleyin, masalara QR kodunuzu koyun.' },
  { icon: Sparkles, title: 'Her hafta harekete geçin', text: 'Haftalık özetle neyin değiştiğini görün, yanıtları asistana yazdırın.' },
];

const AUDIENCES = [
  {
    value: 'kafe', label: 'Kafeler', icon: Coffee, color: 'brown', role: 'business',
    title: 'Kahvenizden servisinize, her ayrıntı için',
    text: 'Kafelerde yorumlar çoğunlukla bekleme süresi, ortam ve fiyat üzerine yoğunlaşır. Mekanly bunları ayrı ayrı izler, hangisinin puanınızı düşürdüğünü gösterir.',
    points: ['Yoğun saatlerdeki servis şikâyetlerini yakalayın', 'Çalışanlarla paylaşılacak haftalık özet', 'Masalara QR ile anlık geri bildirim'],
    cta: 'Kafeniz için başlayın',
  },
  {
    value: 'restoran', label: 'Restoranlar', icon: UtensilsCrossed, color: 'orange', role: 'business',
    title: 'Mutfaktan salona tüm deneyimi ölçün',
    text: 'Lezzet ve porsiyon yorumlarını servis ve temizlikten ayırarak mutfak ile salon ekibine ayrı ayrı geri bildirim verin.',
    points: ['Lezzet ve servis puanlarını ayrı izleyin', 'Olumsuz yorumlara hızlı ve özenli yanıt', 'Bölgedeki rakiplerle karşılaştırma'],
    cta: 'Restoranınız için başlayın',
  },
  {
    value: 'gezgin', label: 'Gezginler', icon: Route, color: 'blue', role: 'customer',
    title: 'Gezginler için kişisel rota planlayıcı',
    text: 'Şehri, ilgi alanlarınızı ve bütçenizi seçin; yapay zekâ size üç farklı gezi rotası hazırlasın, harita üzerinde görün.',
    points: ['İlgi alanınıza göre üç alternatif rota', 'Toplu taşıma ve yürüyüş bilgisi', 'Sohbetle planı değiştirin'],
    cta: 'Gezinizi planlayın',
  },
];

// İletişim: proje kökündeki .env içinde VITE_WHATSAPP_NUMBER=905xxxxxxxxx tanımlanırsa WhatsApp düğmeleri görünür
const WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '');
// VITE_CONTACT_EMAIL tanımlanırsa alt bilgide iletişim e-postası görünür
const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL || '').trim();
const whatsappUrl = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

const PLAN_FEATURES = [
  'Sınırsız yorum analizi ve konu puanları',
  'Yapay zekâ yanıt asistanı',
  'Masalar için QR geri bildirimi',
  'Rakip sıralaması ve haftalık özet',
  'PDF rapor',
];

const FAQ = [
  {
    q: 'Ücretli mi?',
    a: 'Erken erişim döneminde tüm özellikler ücretsiz. Ücretli plana geçmeden önce size haber vereceğiz; siz onaylamadan hiçbir ücret alınmaz, kart bilgisi de istemiyoruz.',
  },
  {
    q: 'Google yorumlarım otomatik gelir mi?',
    a: 'Şu an yorumlarınızı kopyala-yapıştır ile ekleyebilir ya da masalara koyacağınız QR kodla doğrudan müşterilerinizden toplayabilirsiniz. Google hesabı bağlantısı üzerinde çalışıyoruz.',
  },
  { q: 'Müşterilerimin bir uygulama indirmesi gerekir mi?', a: 'Hayır. QR kodu okutan müşteri, tarayıcıda açılan kısa bir formla puan ve yorum bırakır.' },
  { q: 'Yapay zekânın yazdığı yanıtlar kendiliğinden yayınlanır mı?', a: 'Hayır. Asistan yalnızca taslak hazırlar. Siz okuyup düzenledikten sonra kopyalayıp kullanırsınız.' },
  {
    q: 'Verilerim nerede saklanıyor?',
    a: 'QR geri bildirimleri Mekanly sunucusunda saklanır; panelden okumak için işletmenize özel gizli bir anahtar gerekir. Elle eklediğiniz yorumlar kullandığınız tarayıcıda saklanır; incelenmek üzere sunucumuza gönderilir ama veritabanımıza kaydedilmez. Yorumları incelerken ve yanıt taslağı hazırlarken Google’ın yapay zekâ hizmetinden de yararlanabiliriz. Ayrıntılar, sayfanın altındaki gizlilik politikasında.',
  },
];

const SectionHead = ({ eyebrow, title, text }) => (
  <div className="mx-auto max-w-2xl text-center">
    <p className="brand-text inline-block text-[15px] font-semibold">{eyebrow}</p>
    <h2 className="mt-2 text-[clamp(1.9rem,3.8vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.035em] text-label">{title}</h2>
    {text && <p className="mt-4 text-[17px] leading-relaxed text-label-2">{text}</p>}
  </div>
);

// Bento kartı: başlık + açıklama + altta küçük görsel
const Bento = ({ icon, color, title, text, className, visualClassName, children }) => (
  <li className={cx('card flex flex-col overflow-hidden', className)}>
    <div className="flex-1 p-6 pb-4">
      <IconTile icon={icon} color={color} size={34} />
      <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.015em] text-label">{title}</h3>
      <p className="mt-1.5 text-[14px] leading-relaxed text-label-2">{text}</p>
    </div>
    {children && (
      <div className={cx('px-6 pb-6', visualClassName)} aria-hidden="true">
        <div className="pointer-events-none rounded-[14px] bg-canvas p-3">{children}</div>
      </div>
    )}
  </li>
);

/* ------------------------------------------------------------------ */
/* Sayfa                                                               */
/* ------------------------------------------------------------------ */
export const Landing = ({ theme, onThemeChange, onStart, onLogin, onDemo }) => {
  const [active, setActive] = useState('analysis');
  const [audience, setAudience] = useState('kafe');
  const [demoBusy, setDemoBusy] = useState(false);
  const aud = AUDIENCES.find((a) => a.value === audience);

  const runDemo = async () => {
    setDemoBusy(true);
    try {
      await onDemo();
    } finally {
      setDemoBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="chrome sticky top-0 z-40 border-b border-separator">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 md:px-8">
          <a href="#top" className="rounded-lg" aria-label="Mekanly ana sayfa">
            <Logo size={28} />
          </a>
          <nav aria-label="Sayfa bölümleri" className="hidden items-center gap-7 text-[13px] text-label-2 md:flex">
            <a href="#ozellikler" className="hover:text-label">Özellikler</a>
            <a href="#nasil" className="hover:text-label">Nasıl çalışır</a>
            <a href="#kimler" className="hover:text-label">Kimler için</a>
            <a href="#fiyat" className="hover:text-label">Fiyat</a>
            <a href="#sss" className="hover:text-label">SSS</a>
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden sm:block">
              <ThemeSwitch theme={theme} onChange={onThemeChange} />
            </span>
            <Button variant="plain" size="sm" onClick={onLogin}>Giriş yapın</Button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Kahraman: ortalanmış başlık + panel önizlemesi */}
        <section className="relative overflow-hidden">
          <div className="landing-glow pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-8 text-center md:px-8 lg:pt-24">
            <a
              href="#fiyat"
              className="press inline-flex items-center gap-2 rounded-full border border-separator bg-surface py-1 pr-3 pl-1 text-[13px] text-label-2 hover:text-label"
            >
              <span className="brand-gradient rounded-full px-2 py-0.5 text-[11px] font-semibold text-white">Erken erişim</span>
              Şimdilik tamamen ücretsiz
              <ArrowRight size={13} aria-hidden="true" />
            </a>
            <h1 className="mx-auto mt-6 max-w-4xl text-[clamp(2.5rem,6.2vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.045em] text-label">
              Kötü yorumu,
              <br />
              <span className="brand-text">büyümeden yakalayın.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-[clamp(1.05rem,1.6vw,1.25rem)] leading-relaxed text-label-2">
              Mekanly müşterilerinizin yorumlarını sizin yerinize okur. Neyin sevildiğini, neyin aksadığını ve bu hafta neyi düzeltmeniz gerektiğini sade bir dille söyler.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button variant="primary" className="h-12 px-6 text-[16px]" onClick={() => onStart('business')}>
                Ücretsiz başlayın <ArrowRight size={17} aria-hidden="true" />
              </Button>
              <Button variant="secondary" icon={Sparkles} className="h-12 px-6 text-[16px]" onClick={runDemo} disabled={demoBusy}>
                {demoBusy ? 'Hazırlanıyor…' : 'Demoyu inceleyin'}
              </Button>
            </div>
            <p className="mt-3 text-[13px] text-label-3">Örnek işletme hemen açılır, kayıt gerekmez.</p>

            <div className="mt-14 mb-6 flex justify-center">
              <SegmentedControl
                label="Panelden örnekler"
                value={active}
                onChange={setActive}
                options={SHOWCASE}
                mobileCols="grid-cols-3"
                className="max-w-md sm:max-w-none"
              />
            </div>
            <div className="text-left">
              <Preview active={active} />
            </div>
          </div>
        </section>

        {/* Özellikler: bento ızgarası */}
        <section id="ozellikler" className="scroll-mt-16 py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-8">
            <SectionHead
              eyebrow="Özellikler"
              title="Yorumdan yapılacaklara, tek yerde."
              text="Analizle başlayın; QR kodu, yanıt asistanını ve raporları ihtiyaç duydukça kullanın. Hepsi aynı veriyle çalışır."
            />
            <ul className="mt-14 grid gap-4 md:grid-cols-3">
              <Bento
                className="md:col-span-2"
                icon={ChartNoAxesColumn}
                color="indigo"
                title="Neyin sevildiğini, neyin aksadığını görün"
                text="Her yorumu okuyup lezzet, servis, fiyat, temizlik ve ortamı ayrı ayrı puanlar. “Fena değil ama…” gibi Türkçe ifadeleri anlar ve puanınızı en çok düşüren konuyu işaretler."
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <ScreenAnalysis />
                  <ScreenAspects />
                </div>
              </Bento>
              <Bento icon={MessageSquareReply} color="green" title="Yanıt asistanı" text="Samimi ya da resmi tonda, yoruma özel yanıt taslağı. Siz onaylayıp kopyalarsınız.">
                <ScreenReply />
              </Bento>
              <Bento icon={QrCode} color="teal" title="QR geri bildirimi" text="Müşteriler uygulama indirmeden yorum bırakır. Şikâyeti Google’a düşmeden önce siz duyarsınız.">
                <div className="flex items-center justify-center py-1">
                  <div className="card p-3"><QrArt cell="h-2 w-2" /></div>
                </div>
              </Bento>
              <Bento icon={Trophy} color="yellow" title="Rakip sıralaması" text="Yakınınızdaki benzer işletmelerle Google puanı ve değerlendirme sayısına göre kendinizi karşılaştırın.">
                <ScreenRivals />
              </Bento>
              <Bento icon={ClipboardList} color="purple" title="Yapılacaklar" text="Yorumlardan çıkan öneriler, önem sırasına dizilmiş bir listeye dönüşür.">
                <ScreenActions />
              </Bento>
              <Bento
                className="md:col-span-3 md:flex-row md:items-center"
                icon={FileText}
                color="blue"
                title="Haftalık özet ve PDF rapor"
                text="Bu hafta ne değişti, kaç olumsuz yorum geldi, en çok neden şikâyet edildi; tek kartta görün. Raporu PDF olarak kaydedip ekibinizle paylaşın."
                visualClassName="md:w-[26rem] md:shrink-0 md:pt-6"
              >
                <ScreenReport />
              </Bento>
            </ul>
            <div className="card mt-4 flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
              <IconTile icon={Store} color="indigo" size={40} />
              <div className="flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[16px] font-semibold text-label">
                  Google hesabı bağlantısı <Badge tone="tint">Yakında</Badge>
                </p>
                <p className="mt-1 text-[14px] leading-relaxed text-label-2">
                  Google hesabınızı bağladığınızda tüm yorumlarınız kendiliğinden gelecek ve yanıtlarınızı doğrudan Google’da yayınlayabileceksiniz.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Nasıl çalışır */}
        <section id="nasil" className="scroll-mt-16 bg-surface py-20">
          <div className="mx-auto max-w-5xl px-4 md:px-8">
            <SectionHead eyebrow="Nasıl çalışır" title="Üç adımda hazır." />
            <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
              <span className="brand-gradient absolute top-6 right-[16%] left-[16%] hidden h-0.5 opacity-40 md:block" aria-hidden="true" />
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative text-center">
                  <span className="brand-gradient relative mx-auto flex h-12 w-12 items-center justify-center rounded-full text-white shadow-[0_8px_20px_-6px_rgba(99,102,241,0.6)]">
                    <s.icon size={20} aria-hidden="true" />
                  </span>
                  <p className="mt-5 text-[12px] font-semibold uppercase tracking-[0.1em] text-label-3">Adım {i + 1}</p>
                  <h3 className="mt-1 text-[19px] font-semibold text-label">{s.title}</h3>
                  <p className="mx-auto mt-2 max-w-[18rem] text-[15px] leading-relaxed text-label-2">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Kimler için */}
        <section id="kimler" className="scroll-mt-16 py-20">
          <div className="mx-auto max-w-5xl px-4 md:px-8">
            <SectionHead eyebrow="Kimler için" title="Her masaya, her şehre." />
            <div className="mt-10 flex justify-center">
              <SegmentedControl label="Kimler için" value={audience} onChange={setAudience} options={AUDIENCES} />
            </div>
            <div key={aud.value} className="card hero-surface rise mt-8 grid items-center gap-8 p-7 md:grid-cols-[1fr_auto] md:p-10" style={{ '--hero-a': `var(--sys-${aud.color})`, '--hero-b': 'var(--brand-b)' }}>
              <div>
                <h3 className="text-[clamp(1.5rem,2.6vw,2rem)] font-bold leading-tight tracking-[-0.025em] text-label">{aud.title}</h3>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-label-2">{aud.text}</p>
                <ul className="mt-6 space-y-2.5">
                  {aud.points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-[15px] text-label">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ui-tint)]" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
                <Button variant="primary" className="mt-7 h-11 px-5" onClick={() => onStart(aud.role)}>
                  {aud.cta} <ArrowRight size={16} aria-hidden="true" />
                </Button>
              </div>
              <div className="hidden md:block" aria-hidden="true">
                <IconTile icon={aud.icon} color={aud.color} size={132} />
              </div>
            </div>
          </div>
        </section>

        {/* Fiyat: erken erişim */}
        <section id="fiyat" className="scroll-mt-16 bg-surface py-20">
          <div className="mx-auto max-w-5xl px-4 md:px-8">
            <SectionHead
              eyebrow="Fiyat"
              title="Erken erişimde ücretsiz."
              text="Ürünü kafe ve restoranlarla birlikte geliştiriyoruz. Bu dönemde katılan işletmeler tüm özellikleri ücretsiz kullanır."
            />
            <div className="mt-12 grid gap-4 md:grid-cols-[1.15fr_1fr]">
              <div className="card relative overflow-hidden p-7 md:p-8">
                <div className="brand-gradient absolute inset-x-0 top-0 h-1" aria-hidden="true" />
                <p className="text-[15px] font-semibold text-label">Erken erişim</p>
                <p className="mt-3 flex items-baseline gap-2">
                  <span className="text-[44px] font-bold leading-none tracking-[-0.04em] text-label">0 ₺</span>
                  <span className="text-[15px] text-label-2">/ ay</span>
                </p>
                <p className="mt-2 text-[14px] text-label-2">Kredi kartı gerekmez.</p>
                <ul className="mt-6 space-y-2.5">
                  {PLAN_FEATURES.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-[15px] text-label">
                      <Check size={17} className="shrink-0 text-positive" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button variant="primary" className="mt-7 h-11 w-full" onClick={() => onStart('business')}>
                  Ücretsiz başlayın <ArrowRight size={16} aria-hidden="true" />
                </Button>
              </div>
              <div className="card hero-surface flex flex-col p-7 md:p-8" style={{ '--hero-a': 'var(--brand-a)', '--hero-b': 'var(--brand-b)' }}>
                <IconTile icon={Sparkles} color="purple" size={40} />
                <p className="mt-5 text-[19px] font-semibold tracking-[-0.015em] text-label">Pilot işletme programı</p>
                <p className="mt-2 text-[15px] leading-relaxed text-label-2">
                  İlk işletmelerimizle kurulumu birlikte yapıyor, QR kodlarınızı hazırlıyor ve ilk raporunuzu beraber yorumluyoruz. Önerileriniz ürüne doğrudan yansıyor.
                </p>
                <p className="mt-4 text-[13px] leading-relaxed text-label-3">
                  Ücretli plana geçmeden önce haber veririz; siz onaylamadan hiçbir ücret alınmaz.
                </p>
                <div className="mt-auto pt-6">
                  {WHATSAPP ? (
                    <a
                      href={whatsappUrl('Merhaba, Mekanly pilot programı hakkında bilgi almak istiyorum.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="press inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#25d366] px-5 text-[15px] font-semibold text-white"
                    >
                      <MessageCircle size={17} aria-hidden="true" /> WhatsApp’tan yazın
                    </a>
                  ) : (
                    <Button variant="secondary" className="h-11 w-full" onClick={runDemo} disabled={demoBusy}>
                      {demoBusy ? 'Hazırlanıyor…' : 'Önce demoyu inceleyin'}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SSS */}
        <section id="sss" className="scroll-mt-16 py-20">
          <div className="mx-auto max-w-3xl px-4 md:px-8">
            <SectionHead eyebrow="Sık sorulanlar" title="Aklınıza takılanlar." />
            <div className="mt-10 space-y-3">
              {FAQ.map((f) => (
                <details key={f.q} className="faq rounded-[16px] bg-surface-2 px-5">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 text-[16px] font-medium text-label">
                    {f.q}
                    <ChevronDown size={18} className="faq-chevron shrink-0 text-label-2" aria-hidden="true" />
                  </summary>
                  <p className="pb-5 text-[15px] leading-relaxed text-label-2">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Son çağrı */}
        <section className="relative overflow-hidden py-24 text-center">
          <div className="landing-glow pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto max-w-3xl px-4">
            <h2 className="text-[clamp(2rem,4.4vw,3.2rem)] font-bold leading-[1.05] tracking-[-0.04em] text-label">
              Bir sonraki şikâyeti
              <br />
              <span className="brand-text">herkesten önce siz duyun.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-label-2">
              İşletmenizi ekleyin, yorumlarınızı yapıştırın ve ilk analizinizi birkaç dakikada görün.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button variant="primary" className="h-12 px-6 text-[16px]" onClick={() => onStart('business')}>
                Ücretsiz başlayın <ArrowRight size={17} aria-hidden="true" />
              </Button>
              <Button variant="secondary" icon={Sparkles} className="h-12 px-6 text-[16px]" onClick={runDemo} disabled={demoBusy}>
                {demoBusy ? 'Hazırlanıyor…' : 'Demoyu inceleyin'}
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-separator">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-8">
          <div>
            <Logo size={24} textClassName="text-[15px]" />
            <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-label-2">
              Kafe ve restoranlar için müşteri yorumu analizi, yanıt asistanı ve QR geri bildirimi.
            </p>
            {CONTACT_EMAIL && (
              <a href={`mailto:${CONTACT_EMAIL}`} className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-tint hover:underline">
                <Mail size={14} aria-hidden="true" /> {CONTACT_EMAIL}
              </a>
            )}
            <nav aria-label="Yasal bilgiler" className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-label-2">
              {LEGAL_PAGES.map((p) => (
                <a key={p.hash} href={p.hash} className="hover:text-label">{p.title}</a>
              ))}
            </nav>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] text-label-2">
            <a href="#ozellikler" className="hover:text-label">Özellikler</a>
            <a href="#fiyat" className="hover:text-label">Fiyat</a>
            <a href="#sss" className="hover:text-label">SSS</a>
            {WHATSAPP && (
              <a href={whatsappUrl('Merhaba, Mekanly hakkında bilgi almak istiyorum.')} target="_blank" rel="noopener noreferrer" className="hover:text-label">
                İletişim
              </a>
            )}
            <button type="button" onClick={() => onStart('customer', 'login')} className="hover:text-label">Gezgin olarak giriş yapın</button>
            <span className="sm:hidden"><ThemeSwitch theme={theme} onChange={onThemeChange} /></span>
            <span className="text-label-3">© 2026 Mekanly</span>
          </div>
        </div>
      </footer>

      {WHATSAPP && (
        <a
          href={whatsappUrl('Merhaba, Mekanly hakkında bilgi almak istiyorum.')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp’tan bize yazın"
          className="press fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex h-14 items-center gap-2 rounded-full bg-[#25d366] pr-5 pl-4 text-[15px] font-semibold text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,0.7)]"
        >
          <MessageCircle size={22} aria-hidden="true" />
          <span className="hidden sm:inline">Bize yazın</span>
        </a>
      )}
    </div>
  );
};

export default Landing;
