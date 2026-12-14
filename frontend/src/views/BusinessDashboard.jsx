import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight, ClipboardPaste, CloudOff, FileText, LayoutGrid, ListChecks, MapPin, MessageSquarePlus,
  MessageSquareText, QrCode, RotateCw, Store, Trophy,
} from 'lucide-react';
import { api } from '../services/api';
import { DEMO_BUSINESS } from '../services/demo';
import { Badge, Button, Card, EmptyState, HeroCard, IconTile, Skeleton } from '../ui/ui';
import { cx } from '../ui/cx';
import {
  ActionsSection, CompetitorsSection, OverviewSection, ReviewsSection,
} from './business/sections';
import { NAV_ITEMS } from './business/sectionMeta';
import { AddReviewsSheet } from './business/AddReviewsSheet';
import { parseReviewLines, reviewsToText } from './business/reviewText';
import { FeedbackSection } from './business/FeedbackSection';
import { Onboarding } from './business/Onboarding';
import { WeeklySummary } from './business/WeeklySummary';
import { computeWeekly } from './business/weekly';
import { PrintReport } from './business/Report';

const NAV_ICONS = { overview: LayoutGrid, reviews: MessageSquareText, feedback: QrCode, competitors: Trophy, actions: ListChecks };
const NAV_COLORS = { overview: 'blue', reviews: 'green', feedback: 'teal', competitors: 'orange', actions: 'purple' };
// Mobil alt sekme çubuğu için kısa etiketler
// QR geri bildirimi telefonda sığmadığı için kısaltıldı
const TAB_LABELS = { overview: 'Genel bakış', reviews: 'Yorumlar', feedback: 'QR', competitors: 'Rakipler', actions: 'Yapılacaklar' };
const onboardedKey = (bizKey) => `sentimap_onboarded::${bizKey}`;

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
  // İlk giriş sihirbazı (demo işletmede ve daha önce tamamlandıysa gösterilmez)
  const [onboardingOpen, setOnboardingOpen] = useState(
    () => fallbackName !== DEMO_BUSINESS && !readJSON(onboardedKey(bizKey), false) && !manualReviews.length
  );
  const [reviewsFilter, setReviewsFilter] = useState('all');
  const [printing, setPrinting] = useState(false);

  // QR geri bildirimleri: her analizde Google / elle girilen yorumlara eklenir
  const [qrPage, setQrPage] = useState(() => readJSON(feedbackKey(bizKey), null));
  const [qrEntries, setQrEntries] = useState([]);
  const [qrState, setQrState] = useState({ status: 'idle', error: '' });
  const qrRef = useRef([]);
  const lastBaseRef = useRef(null);

  // Aynı anda birden çok analiz çalışabilir (ilk açılış + QR yorumları gelince): yalnızca en sonuncunun sonucu yazılır
  const analysisReqRef = useRef(0);
  const runAnalysis = useCallback(async (reviews, name, category) => {
    lastBaseRef.current = { reviews, name, category };
    const req = ++analysisReqRef.current;
    const result = await api.analyzeGoogleReviews([...reviews, ...qrRef.current], name, category);
    if (req === analysisReqRef.current) setAnalysis(result);
    return result;
  }, []);

  // Google'a bağlı işletme: ayrıntıları ve yorumları backend üzerinden çek, analiz et
  useEffect(() => {
    if (!placeId || caps?.loading) return;
    let cancelled = false;

    (async () => {
      try {
        if (!caps?.places) throw new Error('Google’dan bilgi alınamıyor. Yorumlarınızı elle ekleyerek devam edebilirsiniz.');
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
        setError(api.errorMessage(err, err.message || 'İşletme bilgileri yüklenemedi. “Tekrar deneyin”e basın ya da yorumları elle ekleyin.'));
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
      setCompetitor({ status: 'error', message: api.errorMessage(err, 'Rakip bilgileri şu an alınamadı. Birkaç dakika sonra tekrar deneyin.') });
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
        setQrState({ status: 'error', error: api.errorMessage(err, 'QR geri bildirimleri yüklenemedi. “Yenileyin”e basarak tekrar deneyin.') });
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
      setQrState({ status: 'error', error: api.errorMessage(err, 'QR kodu oluşturulamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.') });
    }
  };

  // filter: Yorumlar bölümü belirli bir duygu filtresiyle açılabilir (ör. haftalık özetten "Olumsuzları gör")
  const openSection = (value, filter) => {
    if (value === 'reviews') setReviewsFilter(filter || 'all');
    setSection(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finishOnboarding = (choice) => {
    localStorage.setItem(onboardedKey(bizKey), '1');
    setOnboardingOpen(false);
    if (choice === 'paste') setSheetOpen(true);
    if (choice === 'qr') {
      setSection('feedback');
      if (!qrPage) createFeedbackPage();
    }
  };
  const skipOnboarding = useCallback(() => {
    localStorage.setItem(onboardedKey(bizKey), '1');
    setOnboardingOpen(false);
  }, [bizKey]);
  const endPrint = useCallback(() => setPrinting(false), []);

  // Rakipler bölümü açıkken işletmenin konumu hazır olduğunda analizi bir kez başlat
  useEffect(() => {
    if (section !== 'competitors' || competitor.status !== 'idle' || business.lat == null) return;
    (async () => {
      await loadCompetitors();
    })();
  }, [section, competitor.status, business.lat, loadCompetitors]);

  // Elle eklenen yorumları analiz et (olay işleyicilerinden çağrılır)
  const analyzeManual = useCallback(
    (reviews, name, category) => {
      setStatus('loading');
      setError('');
      runAnalysis(reviews, name, category)
        .then(() => setStatus('ready'))
        .catch((err) => {
          setError(err.message || 'Yorumlar incelenemedi. Tekrar deneyin; sorun sürerse yorumları kısaltın.');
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
        setError(err.message || 'Yorumlar incelenemedi. Tekrar deneyin; sorun sürerse yorumları kısaltın.');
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
  // Yorum analizinden bağımsız çizilen bölümler
  const standalone = section === 'feedback' || section === 'competitors';
  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const weekly = useMemo(() => (analysis ? computeWeekly(analysis) : null), [analysis]);

  const navCounts = {
    reviews: analysis?.distribution?.total,
    feedback: qrEntries.length || null,
    actions: actions.length ? actions.filter((a) => !a.done).length : null,
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl gap-8 px-4 pt-6 pb-28 md:px-8 md:pt-10 lg:pb-10">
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
            Başka işletme seçin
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
          <div className="flex shrink-0 flex-wrap gap-2">
            {status === 'ready' && analysis && (
              <Button variant="secondary" icon={FileText} onClick={() => setPrinting(true)} title="Raporu PDF olarak kaydedin">
                Raporu yazdır / PDF kaydet
              </Button>
            )}
            {isManual && status !== 'needs-reviews' && (
              <Button variant="secondary" icon={MessageSquarePlus} onClick={() => setSheetOpen(true)}>
                Yorumları düzenleyin
              </Button>
            )}
            {!isManual && (
              <Button variant="secondary" icon={RotateCw} onClick={reload} disabled={status === 'loading'}>
                Yenileyin
              </Button>
            )}
          </div>
        </HeroCard>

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

        {/* Rakip sıralaması yorumlara bağlı değil: yorum olmasa da gösterilir */}
        {section === 'competitors' && (
          <CompetitorsSection business={business} competitor={competitor} onRetry={loadCompetitors} />
        )}

        {!standalone && status === 'loading' && <DashboardSkeleton />}

        {!standalone && status === 'error' && (
          <Card>
            <EmptyState
              icon={CloudOff}
              color="gray"
              title="İşletme bilgileri yüklenemedi"
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button variant="primary" icon={RotateCw} onClick={reload}>Tekrar deneyin</Button>
                  <Button variant="secondary" icon={MessageSquarePlus} onClick={() => setSheetOpen(true)}>Yorumları ekleyin</Button>
                </div>
              }
            >
              {error}
            </EmptyState>
          </Card>
        )}

        {!standalone && status === 'needs-reviews' && (
          <NeedsReviews
            isGoogle={!isManual}
            onPaste={() => setSheetOpen(true)}
            onQr={() => openSection('feedback')}
          />
        )}

        {status === 'ready' && analysis && (
          <>
            {section === 'overview' && (
              <div className="space-y-4">
                <WeeklySummary weekly={weekly} onNavigate={openSection} onReport={() => setPrinting(true)} />
                <OverviewSection business={business} analysis={analysis} actions={actions} onNavigate={openSection} />
              </div>
            )}
            {section === 'reviews' && (
              <ReviewsSection key={reviewsFilter} analysis={analysis} businessName={business.name} initialFilter={reviewsFilter} />
            )}
            {section === 'actions' && (
              <ActionsSection actions={actions} source={analysis.suggestions_source} onToggle={toggleAction} />
            )}
          </>
        )}

        <div className="mt-8 lg:hidden">
          <Button variant="quiet" icon={ArrowLeftRight} onClick={onLogout}>Başka işletme seçin</Button>
        </div>
      </div>

      {sheetOpen && (
        <AddReviewsSheet initialText={reviewsToText(manualReviews)} onClose={closeSheet} onSubmit={handleSaveReviews} />
      )}

      {onboardingOpen && <Onboarding business={business} onFinish={finishOnboarding} onSkip={skipOnboarding} />}

      {printing && analysis && (
        <PrintReport business={business} analysis={analysis} actions={actions} competitor={competitor} weekly={weekly} onDone={endPrint} />
      )}

      {/* Alt sekme çubuğu (telefon ve tablet): başparmakla erişilebilir, iOS tarzı */}
      <nav aria-label="İşletme paneli" className="chrome tabbar fixed inset-x-0 bottom-0 z-40 border-t border-separator lg:hidden">
        <ul className="mx-auto flex max-w-xl">
          {NAV_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.value];
            const active = section === item.value;
            const count = status === 'ready' ? navCounts[item.value] : null;
            return (
              <li key={item.value} className="flex-1">
                <button
                  type="button"
                  onClick={() => openSection(item.value)}
                  aria-current={active ? 'page' : undefined}
                  aria-label={item.label}
                  className={cx(
                    'press relative flex w-full flex-col items-center gap-0.5 pt-2 pb-1.5 text-[10px] font-medium',
                    active ? 'text-tint' : 'text-label-2'
                  )}
                >
                  <Icon size={23} strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
                  <span>{TAB_LABELS[item.value]}</span>
                  {item.value === 'actions' && count ? (
                    <span className="absolute top-1 left-[calc(50%+6px)] min-w-4 rounded-full bg-[var(--ui-red)] px-1 text-[10px] leading-4 font-semibold text-white tnum">
                      {count}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};

/** Yorum yokken: üç yol + yorumlar gelince ne görüleceğinin soluk önizlemesi */
const NeedsReviews = ({ isGoogle, onPaste, onQr }) => (
  <div className="space-y-4">
    <Card className="rise p-5 md:p-6">
      <h2 className="title-2 text-label">İlk analiziniz için yorum gerekiyor</h2>
      <p className="mt-1.5 max-w-[60ch] text-[15px] leading-relaxed text-label-2">
        {isGoogle
          ? 'Google puanınız ve rakipleriniz hazır. Yorum metinlerini inceleyebilmemiz için aşağıdaki yollardan birini seçin.'
          : 'Müşteri yorumlarınızı ekleyin ya da QR kodla toplamaya başlayın; analiz hemen hazırlanır.'}
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <button type="button" onClick={onPaste} className="press flex flex-col items-start gap-3 rounded-[16px] border border-separator bg-surface p-4 text-left hover:bg-surface-2">
          <IconTile icon={ClipboardPaste} color="green" size={34} />
          <span>
            <span className="block text-[15px] font-semibold text-label">Yorumları ekleyin</span>
            <span className="mt-0.5 block text-[13px] leading-snug text-label-2">Google Haritalar ya da başka bir yerden kopyaladıklarınız.</span>
          </span>
        </button>
        <button type="button" onClick={onQr} className="press flex flex-col items-start gap-3 rounded-[16px] border border-separator bg-surface p-4 text-left hover:bg-surface-2">
          <IconTile icon={QrCode} color="teal" size={34} />
          <span>
            <span className="block text-[15px] font-semibold text-label">QR kodla toplayın</span>
            <span className="mt-0.5 block text-[13px] leading-snug text-label-2">Müşterileriniz masadan doğrudan size yazsın.</span>
          </span>
        </button>
        <div className="flex flex-col items-start gap-3 rounded-[16px] border border-dashed border-separator p-4 opacity-70" aria-disabled="true">
          <IconTile icon={Store} color="indigo" size={34} />
          <span>
            <span className="flex items-center gap-2 text-[15px] font-semibold text-label">
              Google hesabınızı bağlayın <Badge tone="tint">Yakında</Badge>
            </span>
            <span className="mt-0.5 block text-[13px] leading-snug text-label-2">Tüm Google yorumlarınız kendiliğinden gelecek.</span>
          </span>
        </div>
      </div>
    </Card>

    {/* Soluk önizleme: yorumlar gelince bu ekran dolacak */}
    <div className="relative" aria-hidden="true">
      <div className="pointer-events-none space-y-4 opacity-55 [mask-image:linear-gradient(to_bottom,#000_35%,transparent)] select-none">
        <Card className="p-5 md:p-6">
          <p className="text-[13px] text-label-2">Memnuniyet puanı</p>
          <p className="hero-figure mt-1 text-label-3">—</p>
          <div className="mt-4 flex h-3 overflow-hidden rounded-full">
            <span className="w-[62%] bg-[var(--viz-pos)] opacity-50" />
            <span className="w-[18%] bg-[var(--viz-neu)] opacity-50" />
            <span className="w-[20%] bg-[var(--viz-neg)] opacity-50" />
          </div>
        </Card>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {['Google puanı', 'İncelenen yorum', 'Olumsuz yorum', 'Yapılacaklar'].map((l) => (
            <Card key={l} className="px-5 py-4">
              <p className="text-[13px] text-label-2">{l}</p>
              <Skeleton className="mt-2 h-7 w-14 animate-none" />
            </Card>
          ))}
        </div>
      </div>
      <p className="absolute inset-x-0 top-10 mx-auto w-fit rounded-full bg-surface px-3.5 py-1.5 text-[13px] font-medium text-label-2 shadow-sm ring-1 ring-[var(--ui-separator)]">
        Yorumlar gelince burada memnuniyet puanı, konu puanları ve haftalık özet görünecek.
      </p>
    </div>
  </div>
);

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
