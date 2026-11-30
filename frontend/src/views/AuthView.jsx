import { useState } from 'react';
import { BarChart3, ChevronLeft, MapPin, MessageSquareText, Route, Search, Store } from 'lucide-react';
import { api } from '../services/api';
import { Button, Card, OptionCard, SegmentedControl, Skeleton, TextField, cx } from '../ui/ui';

const HAS_MAPS_KEY = Boolean(import.meta.env.VITE_MAPS_API_KEY);
const DEMO_PIN = '1234';

const FEATURES = {
  customer: [
    { icon: Route, title: 'Gezi planla', text: 'Tercihlerinize göre üç alternatif rota ve asistanla düzenleme.' },
    { icon: MapPin, title: 'Mekan keşfet', text: 'Yakındaki mekanların müşteri yorumlarını tek bakışta görün.' },
  ],
  business: [
    { icon: MessageSquareText, title: 'Yorum analizi', text: 'Müşterilerin neyi sevip neden şikâyet ettiğini görün.' },
    { icon: BarChart3, title: 'Aksiyon planı', text: 'Yorumlardan çıkan önerileri adım adım takip edin.' },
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
      <Button variant="primary" type="submit" className="w-full" disabled={!name.trim()}>Devam et</Button>
      <p className="text-center text-[12px] leading-relaxed text-label-3">Demo sürüm: şifre gerekmez, bilgileriniz yalnızca bu cihazda saklanır.</p>
    </form>
  );
};

/* ------------------------------ İşletme ------------------------------ */
const searchPlaces = (query) =>
  new Promise((resolve) => {
    if (!window.google?.maps?.places) return resolve(null);
    const service = new window.google.maps.places.PlacesService(document.createElement('div'));
    service.textSearch({ query, type: 'restaurant' }, (results, status) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
        resolve(
          results.slice(0, 8).map((p) => ({
            id: p.place_id,
            name: p.name,
            address: p.formatted_address || '',
            category: p.types?.includes('cafe') ? 'Kafe' : 'Restoran',
          }))
        );
      } else resolve(status === 'ZERO_RESULTS' ? [] : null);
    });
  });

const BusinessForm = ({ onAuthSuccess, isLoaded }) => {
  const canSearch = HAS_MAPS_KEY && isLoaded;
  const [step, setStep] = useState('find'); // find | pin
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [business, setBusiness] = useState(null);
  const [manualCategory, setManualCategory] = useState('Restoran');
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');

  const runSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    const found = await searchPlaces(`${query} ${city}`.trim());
    setSearching(false);
    setResults(found ?? []);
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
        <Button variant="primary" type="submit" className="w-full" disabled={pin.length !== 4}>Panele gir</Button>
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
            {searching ? 'Aranıyor…' : 'Google’da ara'}
          </Button>
        ) : (
          <>
            <div role="radiogroup" aria-label="İşletme türü" className="grid grid-cols-2 gap-2">
              {['Restoran', 'Kafe'].map((c) => (
                <OptionCard key={c} selected={manualCategory === c} onClick={() => setManualCategory(c)} title={c} />
              ))}
            </div>
            <Button variant="primary" className="w-full" disabled={!query.trim()} onClick={continueManually}>Devam et</Button>
            <p className="text-center text-[12px] leading-relaxed text-label-3">
              Google Maps anahtarı tanımlı olmadığı için işletme elle eklenir; yorumları panelde yapıştırabilirsiniz.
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
            <p className="text-center text-[14px] text-label-2">Sonuç bulunamadı.</p>
          )}
          <button type="button" onClick={continueManually} className="w-full text-center text-[14px] font-medium text-tint">
            Listede yok mu? Elle devam edin
          </button>
        </div>
      )}
    </div>
  );
};

/* ------------------------------ Ekran ------------------------------ */
export const AuthView = ({ onAuthSuccess, isLoaded }) => {
  const [role, setRole] = useState('customer');

  return (
    <div className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-10 px-4 py-10 md:px-8 lg:grid-cols-2 lg:gap-16 lg:py-16">
      <div className="space-y-6">
        <div>
          <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-label">
            Yorumları anlayın.
            <br />
            <span className="text-label-2">Şehri keşfedin.</span>
          </h1>
          <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-label-2">
            SentiMap, işletmelere müşteri yorumlarından içgörü, gezginlere kişisel gezi rotası sunar.
          </p>
        </div>
        <ul className="space-y-4">
          {FEATURES[role].map((f) => (
            <li key={f.title} className="flex gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-control text-tint">
                <f.icon size={19} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[15px] font-medium text-label">{f.title}</span>
                <span className="block text-[14px] leading-snug text-label-2">{f.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Card className="w-full p-6 sm:p-7">
        <h2 className="title-2 text-label">Başlayın</h2>
        <p className="mt-1 text-[14px] text-label-2">Nasıl kullanacağınızı seçin.</p>
        <SegmentedControl
          label="Hesap türü"
          value={role}
          onChange={setRole}
          className="mt-5 w-full"
          options={[
            { value: 'customer', label: 'Gezgin' },
            { value: 'business', label: 'İşletme' },
          ]}
        />
        <div className="mt-6">
          {role === 'customer' ? (
            <CustomerForm onAuthSuccess={onAuthSuccess} />
          ) : (
            <BusinessForm onAuthSuccess={onAuthSuccess} isLoaded={isLoaded} />
          )}
        </div>
      </Card>
    </div>
  );
};

export default AuthView;
