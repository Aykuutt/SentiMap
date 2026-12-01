import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight, CloudOff, LayoutGrid, ListChecks, MapPin, MessageSquarePlus,
  MessageSquareText, QrCode, RotateCw, Trophy,
} from 'lucide-react';
import { api } from '../services/api';
import { Badge, Button, Card, EmptyState, HeroCard, IconTile, SegmentedControl, Skeleton, cx } from '../ui/ui';
import {
  ActionsSection, CompetitorsSection, NAV_ITEMS, OverviewSection, ReviewsSection,
} from './business/sections';
import { AddReviewsSheet, parseReviewLines, reviewsToText } from './business/AddReviewsSheet';
import { FeedbackSection } from './business/FeedbackSection';

const NAV_ICONS = { overview: LayoutGrid, reviews: MessageSquareText, feedback: QrCode, competitors: Trophy, actions: ListChecks };
const NAV_COLORS = { overview: 'blue', reviews: 'green', feedback: 'teal', competitors: 'orange', actions: 'purple' };

// İşletme monogramı: baş harf, kategoriye göre renkli kutu
const Monogram = ({ name, category }) => (
  <span
    className="icon-tile h-14 w-14 rounded-[16px] text-[24px] font-semibold md:h-16 md:w-16 md:text-[28px]"
    style={{ '--tile': `var(--sys-${category === 'Kafe' ? 'brown' : 'orange'})` }}
    aria-hidden="true"
  >
    {(name || '?').trim().charAt(0).toLocaleUpperCase('tr-TR')}
  </span>
);

const manualReviewsKey = (name) => `sentimap_manual_reviews::${name}`;
const doneActionsKey = (bizKey) => `sentimap_actions_done::${bizKey}`;
const feedbackKey = (bizKey) => `sentimap_feedback::${bizKey}`;

const readJSON = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export const BusinessDashboard = ({ currentUser, caps, onLogout }) => {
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
    lat: null,
    lng: null,
    photo: null,
    source: placeId ? 'google' : 'manual',
  });
  const [analysis, setAnalysis] = useState(null);
  const [competitor, setCompetitor] = useState({ status: 'idle' });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const bizKey = placeId || `manual::${fallbackName}`;
  const [doneTitles, setDoneTitles] = useState(() => readJSON(doneActionsKey(bizKey), []));

  // QR geri bildirimleri: her analizde Google / elle girilen yorumlara eklenir
  const [qrPage, setQrPage] = useState(() => readJSON(feedbackKey(bizKey), null));
  const [qrEntries, setQrEntries] = useState([]);
  const [qrState, setQrState] = useState({ status: 'idle', error: '' });
  const qrRef = useRef([]);
  const lastBaseRef = useRef(null);

  const runAnalysis = useCallback(async (reviews, name, category) => {
    lastBaseRef.current = { reviews, name, category };
    const result = await api.analyzeGoogleReviews([...reviews, ...qrRef.current], name, category);
    setAnalysis(result);
    return result;
  }, []);

  // Google'a bağlı işletme: ayrıntıları ve yorumları backend üzerinden çek, analiz et
  useEffect(() => {
    if (!placeId || caps?.loading) return;
    let cancelled = false;

    (async () => {
      try {
        if (!caps?.places) throw new Error('Google Places anahtarı tanımlı değil. Yorumları elle ekleyebilirsiniz.');
        const place = await api.placeDetails(placeId);
        if (cancelled) return;
        setBusiness({
          name: place.name,
          category: place.category,
          address: place.full_address || place.address || null,
          rating: place.rating ?? null,
          totalRatings: place.total_ratings ?? null,
          lat: place.lat,
          lng: place.lng,
          photo: place.photo || null,
          source: 'google',
        });
        setCompetitor({ status: 'idle' });

        if (!place.reviews?.length) {
          setStatus('needs-reviews');
          return;
        }
        await runAnalysis(place.reviews, place.name, place.category);
        if (!cancelled) setStatus('ready');
      } catch (err) {
        if (cancelled) return;
        setError(api.errorMessage(err, err.message || 'Veriler yüklenemedi.'));
        setStatus('error');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [placeId, caps?.loading, caps?.places, reloadKey, runAnalysis]);

  // Rakip analizi pahalıdır (6 işletmenin yorumları): yalnızca Rakipler bölümü ilk açıldığında çalışır
  const loadCompetitors = useCallback(async () => {
    if (business.source !== 'google' || business.lat == null) return;
    setCompetitor({ status: 'loading' });
    try {
      const d = await api.analyzeCompetitors(placeId, business.name, business.rating ?? 0, business.lat, business.lng, business.category);
      setCompetitor({ status: 'ready', ranking: d.ranking, summary: d.regional_summary, source: d.source });
    } catch (err) {
      setCompetitor({ status: 'error', message: api.errorMessage(err, 'Rakip servisine ulaşılamadı.') });
    }
  }, [business, placeId]);

  // QR yorumlarını çek; analiz zaten yapıldıysa (ya da yalnızca QR yorumu varsa) yeniden analiz et
  const loadFeedback = useCallback(
    async (page) => {
      if (!page) return;
      setQrState({ status: 'loading', error: '' });
      try {
        const { entries } = await api.listFeedback(page.code, page.owner_token);
        qrRef.current = entries;
        setQrEntries(entries);
        setQrState({ status: 'ready', error: '' });
        const base = lastBaseRef.current;
        if (base) await runAnalysis(base.reviews, base.name, base.category);
        else if (entries.length) await runAnalysis([], business.name, business.category);
        if (base || entries.length) setStatus('ready');
      } catch (err) {
        setQrState({ status: 'error', error: api.errorMessage(err, 'Geri bildirimler alınamadı.') });
      }
    },
    [runAnalysis, business.name, business.category]
  );

  useEffect(() => {
    if (!qrPage) return;
    (async () => {
      await loadFeedback(qrPage);
    })();
    // Yalnızca açılışta ve QR sayfası değiştiğinde
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qrPage]);

  const createFeedbackPage = async () => {
    setQrState({ status: 'creating', error: '' });
    try {
      const page = await api.createFeedbackPage({ name: business.name, category: business.category, placeId });
      const creds = { code: page.code, owner_token: page.owner_token };
      localStorage.setItem(feedbackKey(bizKey), JSON.stringify(creds));
      setQrPage(creds);
    } catch (err) {
      setQrState({ status: 'error', error: api.errorMessage(err, 'QR kodu oluşturulamadı.') });
    }
  };

  const openSection = (value) => {
    setSection(value);
    if (value === 'competitors' && competitor.status === 'idle') loadCompetitors();
  };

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
    feedback: qrEntries.length || null,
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
                  onClick={() => openSection(item.value)}
                  aria-current={active ? 'page' : undefined}
                  className={cx(
                    'press flex w-full items-center gap-3 rounded-[10px] px-2.5 py-2 text-left text-[14px] font-medium',
                    active ? 'bg-control text-label' : 'text-label hover:bg-control'
                  )}
                >
                  <IconTile icon={Icon} color={NAV_COLORS[item.value]} size={26} />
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
            className="press flex w-full items-center gap-3 rounded-[10px] px-2.5 py-2 text-left text-[14px] text-label hover:bg-control"
          >
            <IconTile icon={ArrowLeftRight} color="gray" size={26} />
            Başka işletme seç
          </button>
        </div>
      </nav>

      <div className="min-w-0 flex-1">
        {/* Başlık */}
        {business.photo && (
          <figure className="rise relative mb-4 aspect-[21/8] overflow-hidden rounded-[18px] bg-surface-2">
            <img src={api.placePhotoUrl(business.photo.name, 1400)} alt={`${business.name} fotoğrafı`} className="h-full w-full object-cover" />
            {business.photo.attributions?.length > 0 && (
              <figcaption className="absolute bottom-2 right-3 rounded bg-black/45 px-1.5 py-0.5 text-[10px] text-white">
                Fotoğraf: {business.photo.attributions.join(', ')}
              </figcaption>
            )}
          </figure>
        )}
        <HeroCard a={business.category === 'Kafe' ? 'brown' : 'orange'} b="blue" className="rise mb-6 flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div className="flex min-w-0 items-center gap-4">
          <Monogram name={business.name} category={business.category} />
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2 text-[13px] text-label-2">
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
        </HeroCard>

        {/* Bölüm seçici (dar ekran) */}
        <div className="-mx-4 mb-5 overflow-x-auto px-4 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
          <SegmentedControl size="sm" label="Bölüm" value={section} onChange={openSection} options={NAV_ITEMS} className="min-w-full" />
        </div>

        {section === 'feedback' && (
          <FeedbackSection
            page={qrPage}
            entries={qrEntries}
            status={qrState.status}
            error={qrState.error}
            businessName={business.name}
            onCreate={createFeedbackPage}
            onRefresh={() => loadFeedback(qrPage)}
          />
        )}

        {section !== 'feedback' && status === 'loading' && <DashboardSkeleton />}

        {section !== 'feedback' && status === 'error' && (
          <Card>
            <EmptyState
              icon={CloudOff}
              color="gray"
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

        {section !== 'feedback' && status === 'needs-reviews' && (
          <Card>
            <EmptyState
              icon={MessageSquareText}
              color="green"
              title="Analiz için yorum ekleyin"
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button variant="primary" icon={MessageSquarePlus} onClick={() => setSheetOpen(true)}>
                    Yorum ekle
                  </Button>
                  <Button variant="secondary" icon={QrCode} onClick={() => openSection('feedback')}>
                    QR ile topla
                  </Button>
                </div>
              }
            >
              {isManual
                ? 'Bu işletme Google’a bağlı değil. Müşteri yorumlarını yapıştırın ya da masalara QR kod koyup doğrudan müşterilerinizden toplayın.'
                : 'Google bu işletme için henüz yorum paylaşmıyor. Yorumları elle ekleyin ya da QR kodla müşterilerinizden toplayın.'}
            </EmptyState>
          </Card>
        )}

        {status === 'ready' && analysis && (
          <>
            {section === 'overview' && (
              <OverviewSection business={business} analysis={analysis} actions={actions} onNavigate={openSection} />
            )}
            {section === 'reviews' && (
              <ReviewsSection analysis={analysis} businessName={business.name} />
            )}
            {section === 'competitors' && <CompetitorsSection business={business} competitor={competitor} onRetry={loadCompetitors} />}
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
