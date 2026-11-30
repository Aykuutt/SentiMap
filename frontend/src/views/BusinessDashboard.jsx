import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight, CloudOff, LayoutGrid, ListChecks, MapPin, MessageSquarePlus,
  MessageSquareText, RotateCw, Trophy,
} from 'lucide-react';
import { api } from '../services/api';
import { Badge, Button, Card, EmptyState, SegmentedControl, Skeleton, cx } from './business/ui';
import {
  ActionsSection, CompetitorsSection, NAV_ITEMS, OverviewSection, ReviewsSection,
} from './business/sections';
import { AddReviewsSheet, parseReviewLines, reviewsToText } from './business/AddReviewsSheet';

const NAV_ICONS = { overview: LayoutGrid, reviews: MessageSquareText, competitors: Trophy, actions: ListChecks };

const manualReviewsKey = (name) => `sentimap_manual_reviews::${name}`;
const doneActionsKey = (bizKey) => `sentimap_actions_done::${bizKey}`;

const readJSON = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

// Google Places'tan işletme ayrıntılarını (yorumlar dahil) getirir
const fetchPlaceDetails = (placeId) =>
  new Promise((resolve, reject) => {
    if (!window.google?.maps?.places) {
      reject(new Error('Google Haritalar yüklenemedi. VITE_MAPS_API_KEY tanımlı mı?'));
      return;
    }
    const service = new window.google.maps.places.PlacesService(document.createElement('div'));
    service.getDetails(
      { placeId, fields: ['name', 'formatted_address', 'types', 'rating', 'user_ratings_total', 'reviews', 'geometry'] },
      (place, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && place) resolve(place);
        else reject(new Error(`Google işletme bilgisini vermedi (${status}). API anahtarını ve Places API iznini kontrol edin.`));
      }
    );
  });

export const BusinessDashboard = ({ currentUser, isLoaded, onLogout }) => {
  const placeId = currentUser?.businessId && currentUser.businessId !== 'manual-business' ? currentUser.businessId : null;
  const fallbackName = currentUser?.businessName || 'İşletmem';

  const [section, setSection] = useState('overview');
  const [manualReviews, setManualReviews] = useState(() => readJSON(manualReviewsKey(fallbackName), []));
  // loading | ready | needs-reviews | error
  const [status, setStatus] = useState(() => (placeId || manualReviews.length ? 'loading' : 'needs-reviews'));
  const [error, setError] = useState('');
  const [business, setBusiness] = useState({
    name: fallbackName,
    category: currentUser?.businessCategory || 'Restoran',
    address: null,
    rating: null,
    totalRatings: null,
    source: placeId ? 'google' : 'manual',
  });
  const [analysis, setAnalysis] = useState(null);
  const [competitor, setCompetitor] = useState({ status: 'idle' });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const bizKey = placeId || `manual::${fallbackName}`;
  const [doneTitles, setDoneTitles] = useState(() => readJSON(doneActionsKey(bizKey), []));

  const runAnalysis = useCallback(async (reviews, name, category) => {
    const result = await api.analyzeGoogleReviews(reviews, name, category);
    setAnalysis(result);
    return result;
  }, []);

  // Google'a bağlı işletme: ayrıntıları çek, yorumları analiz et, rakipleri başlat
  useEffect(() => {
    if (!placeId || !isLoaded) return;
    let cancelled = false;

    (async () => {
      try {
        const place = await fetchPlaceDetails(placeId);
        if (cancelled) return;
        const category = place.types?.includes('cafe') ? 'Kafe' : 'Restoran';
        setBusiness({
          name: place.name,
          category,
          address: place.formatted_address || null,
          rating: place.rating ?? null,
          totalRatings: place.user_ratings_total ?? null,
          source: 'google',
        });

        const reviews = place.reviews || [];
        if (!reviews.length) {
          setStatus('needs-reviews');
          return;
        }
        await runAnalysis(reviews, place.name, category);
        if (cancelled) return;
        setStatus('ready');

        const lat = place.geometry?.location?.lat();
        const lng = place.geometry?.location?.lng();
        if (lat != null && lng != null) {
          setCompetitor({ status: 'loading' });
          api
            .analyzeCompetitors(placeId, place.name, place.rating ?? 0, lat, lng, category)
            .then((d) => !cancelled && setCompetitor({ status: 'ready', ranking: d.ranking, summary: d.regional_summary }))
            .catch((err) =>
              !cancelled &&
              setCompetitor({ status: 'error', message: err?.response?.data?.message || 'Rakip servisine ulaşılamadı.' })
            );
        } else {
          setCompetitor({ status: 'error', message: 'İşletmenin konumu alınamadı.' });
        }
      } catch (err) {
        if (cancelled) return;
        setError(err.message || 'Veriler yüklenemedi.');
        setStatus('error');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [placeId, isLoaded, reloadKey, runAnalysis]);

  // Elle eklenen yorumları analiz et (olay işleyicilerinden çağrılır)
  const analyzeManual = useCallback(
    (reviews, name, category) => {
      setStatus('loading');
      setError('');
      runAnalysis(reviews, name, category)
        .then(() => setStatus('ready'))
        .catch((err) => {
          setError(err.message || 'Analiz yapılamadı.');
          setStatus('error');
        });
    },
    [runAnalysis]
  );

  // Elle girilen işletme: açılışta kayıtlı yorumlar varsa analiz et
  useEffect(() => {
    if (placeId || !manualReviews.length) return;
    (async () => {
      try {
        await runAnalysis(manualReviews, fallbackName, business.category);
        setStatus('ready');
      } catch (err) {
        setError(err.message || 'Analiz yapılamadı.');
        setStatus('error');
      }
    })();
    // Yalnızca ilk açılışta çalışır; sonraki değişiklikler analyzeManual ile tetiklenir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reload = () => {
    if (business.source === 'manual') {
      analyzeManual(manualReviews, business.name, business.category);
    } else {
      setStatus('loading');
      setError('');
      setReloadKey((k) => k + 1);
    }
  };

  // Elle eklenen yorumları kaydet; Google işletmesi yüklenemediyse elle moda geçer
  const handleSaveReviews = (text) => {
    const reviews = parseReviewLines(text);
    localStorage.setItem(manualReviewsKey(fallbackName), JSON.stringify(reviews));
    setManualReviews(reviews);
    setSheetOpen(false);
    setBusiness((b) => ({ ...b, source: 'manual' }));
    analyzeManual(reviews, business.name, business.category);
  };

  // Öneriler -> aksiyon listesi (tamamlanma durumu başlığa göre saklanır)
  const actions = useMemo(
    () =>
      (analysis?.suggestions || []).map((s, i) => ({
        id: `${i}-${s.title}`,
        title: s.title,
        text: s.text,
        type: s.type,
        done: doneTitles.includes(s.title),
      })),
    [analysis, doneTitles]
  );

  const toggleAction = (id) => {
    const action = actions.find((a) => a.id === id);
    if (!action) return;
    setDoneTitles((prev) => {
      const next = prev.includes(action.title) ? prev.filter((t) => t !== action.title) : [...prev, action.title];
      localStorage.setItem(doneActionsKey(bizKey), JSON.stringify(next));
      return next;
    });
  };

  const isManual = business.source === 'manual';
  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const navCounts = {
    reviews: analysis?.distribution?.total,
    actions: actions.length ? actions.filter((a) => !a.done).length : null,
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl gap-8 px-4 py-6 md:px-8 md:py-10">
      {/* Kenar çubuğu (geniş ekran) */}
      <nav aria-label="İşletme paneli" className="sticky top-20 hidden w-52 shrink-0 self-start lg:block">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.value];
            const active = section === item.value;
            const count = status === 'ready' ? navCounts[item.value] : null;
            return (
              <li key={item.value}>
                <button
                  type="button"
                  onClick={() => setSection(item.value)}
                  aria-current={active ? 'page' : undefined}
                  className={cx(
                    'press flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-[14px] font-medium',
                    active ? 'bg-control text-label' : 'text-label-2 hover:bg-control hover:text-label'
                  )}
                >
                  <Icon size={17} strokeWidth={1.9} className={active ? 'text-tint' : ''} aria-hidden="true" />
                  <span className="flex-1">{item.label}</span>
                  {count ? <span className="text-[12px] text-label-3 tnum">{count}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 border-t border-separator pt-4">
          <button
            type="button"
            onClick={onLogout}
            className="press flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-[14px] text-label-2 hover:bg-control hover:text-label"
          >
            <ArrowLeftRight size={16} strokeWidth={1.9} aria-hidden="true" />
            Başka işletme seç
          </button>
        </div>
      </nav>

      <div className="min-w-0 flex-1">
        {/* Başlık */}
        <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[13px] text-label-2">
              <span>{business.category}</span>
              <span aria-hidden="true">·</span>
              <Badge tone={isManual ? 'neutral' : 'tint'}>{isManual ? 'Elle eklenen yorumlar' : 'Google yorumları'}</Badge>
            </div>
            <h1 className="title-large truncate text-label">{business.name}</h1>
            {business.address && (
              <p className="mt-1 flex items-center gap-1 text-[14px] text-label-2">
                <MapPin size={14} aria-hidden="true" className="shrink-0" />
                <span className="truncate">{business.address}</span>
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            {isManual && status !== 'needs-reviews' && (
              <Button variant="secondary" icon={MessageSquarePlus} onClick={() => setSheetOpen(true)}>
                Yorumları düzenle
              </Button>
            )}
            {!isManual && (
              <Button variant="secondary" icon={RotateCw} onClick={reload} disabled={status === 'loading'}>
                Yenile
              </Button>
            )}
          </div>
        </header>

        {/* Bölüm seçici (dar ekran) */}
        <div className="-mx-4 mb-5 overflow-x-auto px-4 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
          <SegmentedControl size="sm" label="Bölüm" value={section} onChange={setSection} options={NAV_ITEMS} className="min-w-full" />
        </div>

        {status === 'loading' && <DashboardSkeleton />}

        {status === 'error' && (
          <Card>
            <EmptyState
              icon={CloudOff}
              title="Veriler yüklenemedi"
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button variant="primary" icon={RotateCw} onClick={reload}>Tekrar dene</Button>
                  <Button variant="secondary" icon={MessageSquarePlus} onClick={() => setSheetOpen(true)}>Yorumları elle ekle</Button>
                </div>
              }
            >
              {error}
            </EmptyState>
          </Card>
        )}

        {status === 'needs-reviews' && (
          <Card>
            <EmptyState
              icon={MessageSquareText}
              title="Analiz için yorum ekleyin"
              action={
                <Button variant="primary" icon={MessageSquarePlus} onClick={() => setSheetOpen(true)}>
                  Yorum ekle
                </Button>
              }
            >
              {isManual
                ? 'Bu işletme Google’a bağlı değil. Müşteri yorumlarını yapıştırın; duygu skoru, anahtar kelimeler ve aksiyon planı hemen hazırlansın.'
                : 'Google bu işletme için henüz yorum paylaşmıyor. Yorumları elle ekleyerek analiz yapabilirsiniz.'}
            </EmptyState>
          </Card>
        )}

        {status === 'ready' && analysis && (
          <>
            {section === 'overview' && (
              <OverviewSection business={business} analysis={analysis} actions={actions} onNavigate={setSection} />
            )}
            {section === 'reviews' && (
              <ReviewsSection analysis={analysis} />
            )}
            {section === 'competitors' && <CompetitorsSection business={business} competitor={competitor} />}
            {section === 'actions' && (
              <ActionsSection actions={actions} source={analysis.suggestions_source} onToggle={toggleAction} />
            )}
          </>
        )}

        <div className="mt-8 lg:hidden">
          <Button variant="quiet" icon={ArrowLeftRight} onClick={onLogout}>Başka işletme seç</Button>
        </div>
      </div>

      {sheetOpen && (
        <AddReviewsSheet initialText={reviewsToText(manualReviews)} onClose={closeSheet} onSubmit={handleSaveReviews} />
      )}
    </div>
  );
};

const DashboardSkeleton = () => (
  <div className="space-y-4" aria-busy="true" aria-label="Analiz hazırlanıyor">
    <Card className="p-6">
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="mt-3 h-12 w-32" />
      <Skeleton className="mt-6 h-7 w-full" />
    </Card>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="px-5 py-4">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-3 h-7 w-14" />
        </Card>
      ))}
    </div>
  </div>
);

export default BusinessDashboard;
