import { useState } from 'react';
import { BarChart3, ChevronLeft, Landmark, MapPin, MessageSquareText, Route, Search, Sparkles, Store, UtensilsCrossed, Waves } from 'lucide-react';
import { api } from '../services/api';
import { startBusinessDemo, startTripDemo } from '../services/demo';
import { Button, Card, IconTile, OptionCard, SegmentedControl, Skeleton, TextField } from '../ui/ui';
import { cx } from '../ui/cx';

const DEMO_PIN = '1234';

const FEATURES = {
  customer: [
    { icon: Route, color: 'blue', title: 'Gezi planlama', text: 'Tercihlerinize göre üç alternatif rota ve asistanla düzenleme.' },
    { icon: MapPin, color: 'red', title: 'Mekân keşfi', text: 'Yakındaki mekânların müşteri yorumlarını tek bakışta görün.' },
  ],
  business: [
    { icon: MessageSquareText, color: 'green', title: 'Yorum analizi', text: 'Müşterilerin neyi sevip neden şikâyet ettiğini görün.' },
    { icon: BarChart3, color: 'purple', title: 'Yapılacaklar', text: 'Yorumlardan çıkan önerileri adım adım takip edin.' },
  ],
};

/* ------------------------------ Müşteri ------------------------------ */
const CustomerForm = ({ onAuthSuccess }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    const { user } = await api.login({ role: 'customer', name, email });
    onAuthSuccess(user);
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <TextField id="customer-name" label="Adınız" placeholder="Örn. Dilara" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" required />
      <TextField id="customer-email" label="E-posta (isteğe bağlı)" type="email" placeholder="ornek@eposta.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      <Button variant="primary" type="submit" className="w-full" disabled={!name.trim()}>Devam edin</Button>
      <p className="text-center text-[12px] leading-relaxed text-label-3">Demo sürüm: şifre gerekmez. Adınız ve e-postanız yalnızca bu cihazda saklanır. Gezi tercihleriniz ve mesajlarınız, plan hazırlanırken sunucumuza ve Google’ın yapay zekâ hizmetine gönderilebilir.</p>
    </form>
  );
};

/* ------------------------------ İşletme ------------------------------ */
const BusinessForm = ({ onAuthSuccess, caps }) => {
  const canSearch = Boolean(caps?.places);
  const [step, setStep] = useState('find'); // find | pin
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [business, setBusiness] = useState(null);
  const [manualCategory, setManualCategory] = useState('Restoran');
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');

  const runSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setSearchError('');
    try {
      setResults(await api.searchPlaces(`${query} ${city}`.trim()));
    } catch (err) {
      setResults([]);
      setSearchError(api.errorMessage(err, 'Google’da arama yapılamadı. Bağlantınızı kontrol edip tekrar deneyin ya da işletmenizi elle ekleyin.'));
    } finally {
      setSearching(false);
    }
  };

  const continueManually = () => {
    if (!query.trim()) return;
    setBusiness({ id: null, name: query.trim(), address: city.trim(), category: manualCategory });
    setStep('pin');
  };

  const submitPin = async (e) => {
    e.preventDefault();
    if (pin !== DEMO_PIN) {
      setPinError('PIN hatalı. Demo PIN: 1234');
      return;
    }
    const { user } = await api.login({
      role: 'business',
      businessId: business.id,
      businessName: business.name,
      businessCategory: business.category,
    });
    onAuthSuccess(user);
  };

  if (step === 'pin') {
    return (
      <form onSubmit={submitPin} className="space-y-4">
        <button type="button" onClick={() => setStep('find')} className="-ml-1 inline-flex items-center gap-0.5 text-[14px] text-tint">
          <ChevronLeft size={17} /> İşletme seçimi
        </button>
        <div className="flex items-center gap-3 rounded-[14px] bg-surface-2 p-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-control text-label-2">
            <Store size={18} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-medium text-label">{business.name}</span>
            <span className="block truncate text-[13px] text-label-2">{business.address || business.category}</span>
          </span>
        </div>
        <label htmlFor="pin" className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-label-2">Yönetici PIN’i</span>
          <input
            id="pin"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={4}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, ''));
              setPinError('');
            }}
            aria-invalid={Boolean(pinError)}
            aria-describedby="pin-hint"
            className={cx(
              'h-12 w-full rounded-xl border bg-surface-2 text-center text-[22px] tracking-[0.6em] text-label focus:outline-none tnum',
              pinError ? 'border-negative' : 'border-separator focus:border-tint'
            )}
          />
          <span id="pin-hint" className={cx('mt-1.5 block text-[12px]', pinError ? 'text-negative' : 'text-label-3')}>
            {pinError || 'Demo PIN: 1234'}
          </span>
        </label>
        <Button variant="primary" type="submit" className="w-full" disabled={pin.length !== 4}>Panele girin</Button>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <form onSubmit={runSearch} className="space-y-3">
        <TextField id="biz-name" label="İşletme adı" placeholder="Örn. Karaköy Kahvecisi" value={query} onChange={(e) => setQuery(e.target.value)} />
        <TextField id="biz-city" label="Şehir veya semt" placeholder="Örn. Kadıköy, İstanbul" value={city} onChange={(e) => setCity(e.target.value)} />
        {canSearch ? (
          <Button variant="primary" type="submit" icon={Search} className="w-full" disabled={!query.trim() || searching}>
            {searching ? 'Aranıyor…' : 'Google’da arayın'}
          </Button>
        ) : (
          <>
            <div role="radiogroup" aria-label="İşletme türü" className="grid grid-cols-2 gap-2">
              {['Restoran', 'Kafe'].map((c) => (
                <OptionCard key={c} selected={manualCategory === c} onClick={() => setManualCategory(c)} title={c} />
              ))}
            </div>
            <Button variant="primary" className="w-full" disabled={!query.trim()} onClick={continueManually}>Devam edin</Button>
            <p className="text-center text-[12px] leading-relaxed text-label-3">
              Google araması şu an kullanılamıyor; işletmenizi elle ekleyebilirsiniz.
            </p>
          </>
        )}
      </form>

      {canSearch && searching && (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
        </div>
      )}

      {canSearch && !searching && results && (
        <div className="space-y-2">
          {results.length > 0 ? (
            <ul className="overflow-hidden rounded-[14px] border border-separator">
              {results.map((r) => (
                <li key={r.id} className="border-t border-separator first:border-0">
                  <button
                    type="button"
                    onClick={() => {
                      setBusiness(r);
                      setStep('pin');
                    }}
                    className="flex w-full items-center gap-3 px-3.5 py-3 text-left hover:bg-control"
                  >
                    <Store size={17} className="shrink-0 text-label-3" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] text-label">{r.name}</span>
                      <span className="block truncate text-[13px] text-label-2">{r.address}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className={cx('text-center text-[14px]', searchError ? 'text-negative' : 'text-label-2')}>
              {searchError || 'Bu adla işletme bulunamadı. Adı farklı yazmayı deneyin ya da elle devam edin.'}
            </p>
          )}
          <button type="button" onClick={continueManually} className="w-full text-center text-[14px] font-medium text-tint">
            Listede yok mu? Elle devam edin
          </button>
        </div>
      )}
    </div>
  );
};

/* ------------------------------ Önizleme ------------------------------ */
// Giriş ekranındaki dekoratif uygulama önizlemesi (örnek görünüm; gerçek veri değildir)
const PreviewCard = ({ className, children }) => (
  <div className={cx('card p-4 shadow-[0_8px_30px_rgba(0,0,0,0.08)]', className)}>{children}</div>
);

const TripPreview = () => (
  <div className="relative h-[21.5rem]">
    <PreviewCard className="float-a absolute left-0 top-0 w-[17.5rem]">
      <p className="text-[12px] text-label-2">İstanbul gezisi · 2 gün</p>
      <p className="headline mt-0.5 text-label">Klasik ve ikonik</p>
      <svg viewBox="0 0 240 70" className="mt-3 w-full" aria-hidden="true">
        <polyline points="24,50 110,20 210,44" fill="none" stroke="var(--ui-tint)" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
        {[[24, 50, 1], [110, 20, 2], [210, 44, 3]].map(([x, y, n]) => (
          <g key={n}>
            <circle cx={x} cy={y} r="10" fill={n === 1 ? 'var(--ui-tint)' : 'var(--ui-surface)'} stroke="var(--ui-tint)" strokeWidth="2" />
            <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize="10" fontWeight="600" fill={n === 1 ? '#fff' : 'var(--ui-tint)'}>{n}</text>
          </g>
        ))}
      </svg>
      <ul className="mt-2 space-y-2">
        {[[Landmark, 'brown', 'Sultanahmet', '09:30'], [UtensilsCrossed, 'orange', 'Karaköy', '12:30'], [Waves, 'teal', 'Kadıköy sahili', '17:30']].map(([Icon, color, name, time]) => (
          <li key={name} className="flex items-center gap-2.5 text-[13px]">
            <IconTile icon={Icon} color={color} size={22} />
            <span className="flex-1 text-label">{name}</span>
            <span className="text-label-3 tnum">{time}</span>
          </li>
        ))}
      </ul>
    </PreviewCard>
    <PreviewCard className="float-b absolute bottom-0 right-0 w-[15rem]">
      <div className="flex justify-end">
        <span className="rounded-[16px] rounded-br-[5px] bg-tint px-3 py-1.5 text-[13px] text-on-tint">Daha ekonomik olsun</span>
      </div>
      <div className="mt-2 flex">
        <span className="rounded-[16px] rounded-bl-[5px] bg-control px-3 py-1.5 text-[13px] text-label">Ücretsiz müzeleri öne aldım.</span>
      </div>
    </PreviewCard>
  </div>
);

const BusinessPreview = () => (
  <div className="relative h-[21.5rem]">
    <PreviewCard className="float-a absolute left-0 top-0 w-[17.5rem]">
      <p className="text-[12px] text-label-2">Memnuniyet puanı</p>
      <p className="mt-0.5 flex items-baseline gap-1">
        <span className="text-[40px] font-bold leading-none tracking-[-0.03em] text-label">82</span>
        <span className="text-[14px] text-label-3">/ 100</span>
      </p>
      <div className="mt-3 flex h-5 gap-[2px]" aria-hidden="true">
        <span className="rounded-[4px]" style={{ flex: 70, background: 'var(--viz-pos)' }} />
        <span className="rounded-[4px]" style={{ flex: 18, background: 'var(--viz-neu)' }} />
        <span className="rounded-[4px]" style={{ flex: 12, background: 'var(--viz-neg)' }} />
      </div>
      <div className="mt-2 flex gap-3 text-[11px] text-label-2">
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-[2px]" style={{ background: 'var(--viz-pos)' }} />Olumlu</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-[2px]" style={{ background: 'var(--viz-neu)' }} />Nötr</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-[2px]" style={{ background: 'var(--viz-neg)' }} />Olumsuz</span>
      </div>
    </PreviewCard>
    <PreviewCard className="float-b absolute bottom-0 right-0 w-[16rem]">
      <p className="mb-2 text-[12px] text-label-2">Müşterilerin söyledikleri</p>
      <ul className="flex flex-wrap gap-1.5 text-[12px]">
        {[['Lezzetli', 12], ['Güler yüzlü', 8], ['Taze', 6], ['Geç geldi', 3]].map(([w, n]) => (
          <li key={w} className="rounded-full bg-control px-2 py-0.5 text-label">
            {w} <span className="text-label-3 tnum">{n}</span>
          </li>
        ))}
      </ul>
    </PreviewCard>
  </div>
);

/* ------------------------------ Ekran ------------------------------ */
// mode: 'signup' (yeni işletme, "Hemen başlayın") | 'login' (mevcut kullanıcı, "Giriş yap")
const CARD_TEXT = {
  signup: { title: 'İşletmenizi ekleyin', text: 'Ücretsiz başlayın, kredi kartı gerekmez.', switchText: 'Zaten kullanıyor musunuz?', switchLabel: 'Giriş yapın', switchHash: 'giris' },
  login: { title: 'Tekrar hoş geldiniz', text: 'Panelinize girmek için işletmenizi seçin.', switchText: 'Mekanly’de yeni misiniz?', switchLabel: 'İşletmenizi ekleyin', switchHash: 'basla' },
};

export const AuthView = ({ onAuthSuccess, caps, initialRole = 'business', mode = 'login', onBack }) => {
  const [role, setRole] = useState(initialRole);
  const [demoBusy, setDemoBusy] = useState(false);
  const card = CARD_TEXT[mode] || CARD_TEXT.login;

  return (
    <div className="ambient flex flex-1">
    <div className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-10 px-4 py-10 md:px-8 lg:grid-cols-2 lg:gap-16 lg:py-16">
      <div className="space-y-8">
        <div>
          {onBack && (
            <button type="button" onClick={onBack} className="press -ml-2 mb-4 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[14px] font-medium text-tint hover:bg-control">
              <ChevronLeft size={16} aria-hidden="true" /> Ana sayfa
            </button>
          )}
          <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-label">
            Yorumları anlayın.
            <br />
            <span className="text-label-2">Şehri keşfedin.</span>
          </h1>
          <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-label-2">
            Mekanly, işletmelere müşteri yorumlarından ne yapmaları gerektiğini, gezginlere kişisel gezi rotası sunar.
          </p>
        </div>
        <div className="hidden max-w-[30rem] md:block" aria-hidden="true">
          {role === 'customer' ? <TripPreview key="trip" /> : <BusinessPreview key="biz" />}
        </div>
        <ul className="space-y-4 md:hidden">
          {FEATURES[role].map((f) => (
            <li key={f.title} className="flex gap-3.5">
              <IconTile icon={f.icon} color={f.color} size={36} />
              <span>
                <span className="block text-[15px] font-medium text-label">{f.title}</span>
                <span className="block text-[14px] leading-snug text-label-2">{f.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Card className="w-full p-6 sm:p-7">
        <h2 className="title-2 text-label">{card.title}</h2>
        <p className="mt-1 text-[14px] text-label-2">{card.text}</p>
        <SegmentedControl
          label="Hesap türü"
          value={role}
          onChange={setRole}
          className="mt-5 w-full"
          options={[
            { value: 'business', label: 'İşletme' },
            { value: 'customer', label: 'Gezgin' },
          ]}
        />
        <div className="mt-6">
          {role === 'customer' ? (
            <CustomerForm onAuthSuccess={onAuthSuccess} />
          ) : (
            <BusinessForm onAuthSuccess={onAuthSuccess} caps={caps} />
          )}
        </div>

        <div className="mt-6 border-t border-separator pt-5 text-center">
          <Button
            variant="secondary"
            icon={Sparkles}
            className="w-full"
            disabled={demoBusy}
            onClick={async () => {
              setDemoBusy(true);
              try {
                onAuthSuccess(await (role === 'business' ? startBusinessDemo() : startTripDemo()));
              } finally {
                setDemoBusy(false);
              }
            }}
          >
            {demoBusy ? 'Hazırlanıyor…' : role === 'business' ? 'Örnek işletmeyle deneyin' : 'Örnek gezi planıyla deneyin'}
          </Button>
          <p className="mt-2 text-[12px] text-label-3">
            {role === 'business'
              ? 'Yorumları, QR geri bildirimleri ve yapılacaklar listesiyle dolu örnek bir kafe açılır.'
              : 'İstanbul’un gerçek mekânlarıyla hazırlanmış 3 rotalı örnek bir plan açılır.'}
          </p>
        </div>
        {onBack && (
          <p className="mt-5 text-center text-[14px] text-label-2">
            {card.switchText}{' '}
            <a href={`#${card.switchHash}`} className="font-medium text-tint hover:underline">{card.switchLabel}</a>
          </p>
        )}
      </Card>
    </div>
    </div>
  );
};

export default AuthView;
