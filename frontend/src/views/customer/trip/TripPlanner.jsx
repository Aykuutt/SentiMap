import { useEffect, useState } from 'react';
import { CalendarDays, CloudOff, Gauge, MapPin, Route, SlidersHorizontal, Wallet } from 'lucide-react';
import { api } from '../../../services/api';
import { Button, Card, EmptyState, HeroCard, SegmentedControl, Skeleton } from '../../../ui/ui';
import { cityColors } from './data';
import { TripQuiz } from './TripQuiz';
import { DEFAULT_PREFS } from './defaultPrefs';
import { TripItinerary } from './TripItinerary';
import { RouteMap } from './RouteMap';
import { TripChat } from './TripChat';

const STORAGE_KEY = 'sentimap_trip';

// Ekran genişliğini izler (Tailwind lg kırılımıyla aynı)
const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
};
const WELCOME = {
  id: 'welcome',
  role: 'assistant',
  text: 'Merhaba, ben Mekanly gezi asistanı. Planınızı yazarak değiştirebilirsiniz: “daha ekonomik olsun”, “müze ekle” gibi.',
};

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};

const stopsOf = (plan, routeId) =>
  (plan?.route_options.find((o) => o.option_id === routeId) || plan?.route_options[0])?.itinerary || [];

export const TripPlanner = () => {
  const [saved] = useState(load);
  const [prefs, setPrefs] = useState(saved.prefs || null);
  const [plan, setPlan] = useState(saved.plan || null);
  const [routeId, setRouteId] = useState(saved.routeId || 1);
  const [messages, setMessages] = useState(saved.messages || [WELCOME]);
  const [activeStep, setActiveStep] = useState(1);
  const [editing, setEditing] = useState(!saved.plan);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [mobileView, setMobileView] = useState('route');
  const isWide = useMediaQuery('(min-width: 1024px)');

  // Plan ve sohbet bu cihazda saklanır: bölümler arasında gezinince kaybolmaz
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ prefs, plan, routeId, messages: messages.slice(-30) }));
  }, [prefs, plan, routeId, messages]);

  const addMessage = (role, text) =>
    setMessages((m) => [...m, { id: `${role}-${Date.now()}-${m.length}`, role, text }]);

  const request = async ({ preferences, message, currentPlan }) => {
    setBusy(true);
    setError('');
    try {
      const history = messages.filter((m) => m.id !== 'welcome').map(({ role, text }) => ({ role, text }));
      const result = await api.planTrip({ preferences, message, currentPlan, history });
      setPlan(result);
      if (!currentPlan) {
        setRouteId(result.route_options[0]?.option_id || 1);
        setActiveStep(1);
      }
      if (result.assistant_message) addMessage('assistant', result.assistant_message);
      return true;
    } catch (err) {
      setError(err?.response?.data?.message || 'Gezi planı şu an hazırlanamadı. Biraz sonra tekrar deneyin.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleQuizComplete = async (p) => {
    setPrefs(p);
    const ok = await request({ preferences: p });
    if (ok) {
      setEditing(false);
      setMobileView('route');
    }
  };

  const handleSend = (text) => {
    addMessage('user', text);
    request({ preferences: prefs, message: text, currentPlan: plan });
  };

  const updateItinerary = (itinerary) => {
    setPlan((p) => ({
      ...p,
      route_options: p.route_options.map((o) => (o.option_id === routeId ? { ...o, itinerary } : o)),
    }));
    if (activeStep > itinerary.length) setActiveStep(itinerary.length || 1);
  };

  const selectRoute = (id) => {
    setRouteId(id);
    setActiveStep(1);
  };

  if (editing || !plan) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-4">
        {error && <ErrorBanner message={error} />}
        <TripQuiz initial={prefs || DEFAULT_PREFS} onComplete={handleQuizComplete} busy={busy} />
        {plan && (
          <div className="text-center">
            <Button variant="plain" onClick={() => setEditing(false)}>Mevcut plana dönün</Button>
          </div>
        )}
      </div>
    );
  }

  const stops = stopsOf(plan, routeId);
  const colors = cityColors(plan.city_name);
  const stats = [
    prefs?.days_count && [CalendarDays, `${prefs.days_count} gün`],
    [Route, `${plan.route_options.length} rota`],
    [MapPin, `${stops.length} durak`],
    prefs?.tempo && [Gauge, `${prefs.tempo} tempo`],
    prefs?.budget && [Wallet, prefs.budget],
  ].filter(Boolean);

  const map = (
    <Card className="p-2">
      <RouteMap stops={stops} activeStep={activeStep} onSelectStep={setActiveStep} />
    </Card>
  );
  const chat = <TripChat messages={messages} onSend={handleSend} busy={busy} />;
  const itinerary = busy && !plan ? (
    <Skeleton className="h-64 w-full" />
  ) : (
    <TripItinerary
      plan={plan}
      preferences={prefs}
      selectedRouteId={routeId}
      onSelectRoute={selectRoute}
      activeStep={activeStep}
      onSelectStep={setActiveStep}
      onUpdateItinerary={updateItinerary}
    />
  );

  return (
    <div className="space-y-5">
      <HeroCard a={colors.a} b={colors.b} className="rise p-5 md:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-label-2">{colors.tagline || 'Gezi planınız'}</p>
            <h2 className="title-large mt-1 text-label">{plan.city_name}</h2>
          </div>
          <Button variant="secondary" icon={SlidersHorizontal} onClick={() => setEditing(true)} className="self-start bg-surface/70 backdrop-blur">
            Tercihleri düzenleyin
          </Button>
        </div>
        <ul className="mt-5 flex flex-wrap gap-2">
          {stats.map(([Icon, text]) => (
            <li key={text} className="inline-flex items-center gap-1.5 rounded-full bg-surface/70 px-3 py-1.5 text-[13px] font-medium text-label backdrop-blur">
              <Icon size={14} strokeWidth={2} className="text-label-2" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
      </HeroCard>

      {error && <ErrorBanner message={error} />}

      {/* Dar ekran: tek görünüm + segment seçici (bileşenler tek kez oluşturulur, durum bölünmez) */}
      {!isWide && (
      <div className="space-y-4">
        <SegmentedControl
          label="Görünüm"
          value={mobileView}
          onChange={setMobileView}
          className="w-full"
          options={[
            { value: 'route', label: 'Rota' },
            { value: 'map', label: 'Harita' },
            { value: 'chat', label: 'Asistan' },
          ]}
        />
        {mobileView === 'route' && itinerary}
        {mobileView === 'map' && map}
        {mobileView === 'chat' && chat}
      </div>
      )}

      {/* Geniş ekran: rota solda, harita ve asistan sağda */}
      {isWide && (
        <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-5">
          <div className="min-w-0">{itinerary}</div>
          <div className="sticky top-20 space-y-4 self-start">
            {map}
            {chat}
          </div>
        </div>
      )}
    </div>
  );
};

const ErrorBanner = ({ message }) => (
  <Card>
    <EmptyState icon={CloudOff} color="gray" title="Plan oluşturulamadı">{message}</EmptyState>
  </Card>
);
