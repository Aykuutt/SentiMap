import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import {
  ArrowRight, Check, CircleAlert, CircleCheck, CircleMinus, Frown, KeyRound, ListChecks,
  MessageSquareText, Smile, Star, Sparkles, Trophy, TriangleAlert, ConciergeBell, Sofa, SprayCan, UtensilsCrossed, Wallet, LayoutList, Reply, Copy, RotateCw, Search,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader, EmptyState, HeroCard, IconTile, SegmentedControl, Sheet, Skeleton, Stars, TextField, cx } from '../../ui/ui';
import { DataTable, HBarList, POLARITY, SentimentSplitBar } from '../../ui/charts';

const nf = new Intl.NumberFormat('tr-TR');
const rf = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// Duygu sonucuna göre başlık kartının ışık renkleri
const HERO_COLORS = { positive: ['green', 'teal'], neutral: ['orange', 'yellow'], negative: ['red', 'pink'] };

export const sentimentVerdict = (label) => {
  if (label === 'positive') return { tone: 'positive', icon: CircleCheck, text: 'Ağırlıklı olumlu' };
  if (label === 'negative') return { tone: 'negative', icon: CircleAlert, text: 'Ağırlıklı olumsuz' };
  return { tone: 'caution', icon: CircleMinus, text: 'Karışık' };
};

// Öneri tipi -> öncelik etiketi (renk + ikon + metin birlikte)
export const PRIORITY = {
  danger: { tone: 'negative', icon: CircleAlert, label: 'Öncelikli' },
  warning: { tone: 'caution', icon: TriangleAlert, label: 'Önemli' },
  info: { tone: 'tint', icon: Sparkles, label: 'Fırsat' },
  success: { tone: 'positive', icon: CircleCheck, label: 'Güçlü yön' },
};

const StatTile = ({ label, value, detail, children, icon, color }) => (
  <Card className="rise px-5 py-4">
    <div className="flex items-center gap-2">
      {icon && <IconTile icon={icon} color={color} size={22} />}
      <p className="text-[13px] text-label-2">{label}</p>
    </div>
    <p className="mt-1 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-label">{value}</p>
    {children}
    {detail && <p className="mt-1 text-[12px] text-label-3">{detail}</p>}
  </Card>
);

const KeywordChips = ({ words, empty }) =>
  words.length ? (
    <ul className="flex flex-wrap gap-1.5">
      {words.map((w) => (
        <li key={w.word} className="rounded-full bg-control px-2.5 py-1 text-[13px] text-label">
          {w.word}
          <span className="ml-1 text-label-3 tnum">{w.count}</span>
        </li>
      ))}
    </ul>
  ) : (
    <p className="text-[13px] text-label-3">{empty}</p>
  );

// Konu bazlı puanlar: Lezzet, Servis, Fiyat, Temizlik, Ortam
const ASPECT_STYLE = {
  lezzet: { icon: UtensilsCrossed, color: 'orange' },
  servis: { icon: ConciergeBell, color: 'blue' },
  fiyat: { icon: Wallet, color: 'green' },
  temizlik: { icon: SprayCan, color: 'teal' },
  ortam: { icon: Sofa, color: 'purple' },
};
const scoreText = (v) => (v == null ? '—' : rf.format(v));

export const AspectCard = ({ aspects }) => {
  const rated = aspects.filter((a) => a.score != null);
  const weakest = rated.length > 1 ? rated.reduce((m, a) => (a.score < m.score ? a : m)) : null;
  return (
    <Card className="rise">
      <CardHeader
        icon={LayoutList}
        color="indigo"
        title="Konulara göre"
        subtitle="Müşterilerin her konudan ne kadar memnun olduğu (10 üzerinden)"
      />
      <ul className="space-y-3.5 px-5 pb-2">
        {aspects.map((a) => {
          const style = ASPECT_STYLE[a.key] || { icon: Sparkles, color: 'gray' };
          return (
            <li key={a.key} className="grid grid-cols-[auto_minmax(5.5rem,8rem)_1fr_auto] items-center gap-3">
              <IconTile icon={style.icon} color={style.color} size={28} />
              <span className="min-w-0">
                <span className="block text-[14px] font-medium text-label">{a.label}</span>
                <span className="block text-[12px] text-label-3">{a.mentions} kez bahsedildi</span>
              </span>
              <span className="h-2 overflow-hidden rounded-full bg-viz-track" aria-hidden="true">
                <span
                  className="bar-grow block h-full rounded-full"
                  style={{ width: `${((a.score ?? 0) / 10) * 100}%`, background: 'var(--viz-pos)' }}
                />
              </span>
              <span className="flex items-center gap-2">
                {weakest?.key === a.key && a.score < 6 && <Badge tone="caution" icon={TriangleAlert}>Öncelik</Badge>}
                <span className="w-9 text-right text-[15px] font-semibold text-label tnum">{scoreText(a.score)}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <div className="px-5 pb-5">
        <DataTable
          caption="Konu puanları"
          columns={['Konu', 'Puan', 'Olumlu', 'Olumsuz']}
          rows={aspects.map((a) => [a.label, scoreText(a.score), a.positive, a.negative])}
        />
      </div>
    </Card>
  );
};

/* ------------------------------------------------------------------ */
/* GENEL BAKIŞ                                                         */
/* ------------------------------------------------------------------ */
export const OverviewSection = ({ business, analysis, actions, onNavigate }) => {
  const dist = analysis.distribution;
  const verdict = sentimentVerdict(analysis.overall_sentiment_label);
  const positiveShare = dist.total ? Math.round((dist.positive / dist.total) * 100) : 0;
  const keywords = analysis.keywords || [];
  const liked = keywords.filter((k) => k.type === 'positive');
  const disliked = keywords.filter((k) => k.type === 'negative');
  const doneCount = actions.filter((a) => a.done).length;
  const openActions = actions.filter((a) => !a.done).slice(0, 3);
  const qrCount = (analysis.analyzed_reviews || []).filter((r) => r.source === 'qr').length;

  const ratings = (analysis.analyzed_reviews || []).map((r) => r.rating).filter((r) => r != null);
  const ratingRows = [5, 4, 3, 2, 1].map((star) => ({
    label: `${star} yıldız`,
    value: ratings.filter((r) => Math.round(r) === star).length,
  }));

  return (
    <div className="space-y-4">
      {/* Kahraman kart: tek bir ana rakam */}
      <HeroCard a={HERO_COLORS[analysis.overall_sentiment_label]?.[0] || 'orange'} b={HERO_COLORS[analysis.overall_sentiment_label]?.[1] || 'yellow'} className="rise p-5 md:p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[13px] text-label-2">Memnuniyet puanı</p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="hero-figure text-label">{analysis.overall_sentiment_score}</span>
              <span className="text-[17px] font-medium text-label-3">/ 100</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge tone={verdict.tone} icon={verdict.icon}>{verdict.text}</Badge>
              <span className="text-[13px] text-label-2">
                {nf.format(dist.total)} yorum · %{positiveShare} olumlu
              </span>
            </div>
          </div>
          <div className="w-full md:max-w-md">
            <p className="mb-2 text-[13px] text-label-2">Yorumların duygu dağılımı</p>
            <SentimentSplitBar distribution={dist} />
          </div>
        </div>
      </HeroCard>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {business.rating != null ? (
          <StatTile
            icon={Star}
            color="yellow"
            label="Google puanı"
            value={rf.format(business.rating)}
            detail={business.totalRatings ? `${nf.format(business.totalRatings)} değerlendirme` : null}
          >
            <div className="mt-1"><Stars value={business.rating} /></div>
          </StatTile>
        ) : (
          <StatTile icon={Star} color="yellow" label="Google puanı" value="—" detail="Google’a bağlı değil" />
        )}
        <StatTile
          icon={MessageSquareText}
          color="blue"
          label="İncelenen yorum"
          value={nf.format(dist.total)}
          detail={[
            dist.total - qrCount > 0 && (business.source === 'google' ? 'Google' : 'elle eklenen'),
            qrCount > 0 && `${qrCount} QR`,
          ].filter(Boolean).join(' + ')}
        />
        <StatTile icon={Frown} color="red" label="Olumsuz yorum" value={nf.format(dist.negative)} detail={dist.negative ? 'Yanıt bekleyebilir' : 'Şikâyet yok'} />
        <StatTile icon={ListChecks} color="purple" label="Yapılacaklar" value={`${doneCount}/${actions.length}`} detail="tamamlanan öneri" />
      </div>

      {analysis.aspects?.length > 0 && <AspectCard aspects={analysis.aspects} />}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader icon={Smile} color="green" title="Müşterilerin söyledikleri" subtitle="Yorumlarda en sık geçen ifadeler" />
          <div className="space-y-4 px-5 pb-5">
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[13px] font-medium text-label">
                <span className="h-2 w-2 rounded-full" style={{ background: POLARITY.positive.color }} aria-hidden="true" />
                Beğenilenler
              </p>
              <KeywordChips words={liked} empty="Yorumlarda belirgin bir övgü ifadesi bulunamadı." />
            </div>
            <div className="border-t border-separator pt-4">
              <p className="mb-2 flex items-center gap-1.5 text-[13px] font-medium text-label">
                <span className="h-2 w-2 rounded-full" style={{ background: POLARITY.negative.color }} aria-hidden="true" />
                Şikâyet edilenler
              </p>
              <KeywordChips words={disliked} empty="Yorumlarda belirgin bir şikâyet ifadesi bulunamadı." />
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            icon={ListChecks}
            color="purple"
            title="Yapılacaklar"
            subtitle="Henüz tamamlanmamış öneriler"
            accessory={
              <Button variant="plain" size="sm" onClick={() => onNavigate('actions')}>
                Tümünü görün <ArrowRight size={14} aria-hidden="true" />
              </Button>
            }
          />
          {openActions.length ? (
            <ul className="px-5 pb-3">
              {openActions.map((a) => {
                const p = PRIORITY[a.type] || PRIORITY.info;
                return (
                  <li key={a.id} className="flex items-start gap-3 border-t border-separator py-3 first:border-0 first:pt-0">
                    <p.icon size={18} className={cx('mt-0.5 shrink-0', `text-${p.tone === 'tint' ? 'tint' : p.tone}`)} aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-label">{a.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-label-2">{a.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState icon={Check} title="Hepsi tamam">Tüm önerileri tamamlandı olarak işaretlediniz.</EmptyState>
          )}
        </Card>
      </div>

      {ratings.length > 0 && (
        <Card>
          <CardHeader icon={Star} color="yellow" title="Yıldız dağılımı" subtitle={`İncelenen ${nf.format(ratings.length)} yorumun verdiği puanlar`} />
          <div className="px-5 pb-5">
            <HBarList rows={ratingRows} unit="yorum" caption="Yıldız dağılımı" valueColumn="Yorum" />
          </div>
        </Card>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* YANIT ASİSTANI                                                      */
/* ------------------------------------------------------------------ */
const ReplySheet = ({ review, businessName, onClose }) => {
  const [tone, setTone] = useState('samimi');
  const [state, setState] = useState({ loading: true, text: '', source: null, error: '' });
  const [copied, setCopied] = useState(false);

  const generate = useCallback(
    async (t) => {
      setState((s) => ({ ...s, loading: true, error: '' }));
      try {
        const res = await api.draftReply({
          review: { text: review.comment, rating: review.rating, author_name: review.author },
          businessName,
          tone: t,
        });
        setState({ loading: false, text: res.reply, source: res.source, error: '' });
      } catch (err) {
        setState({ loading: false, text: '', source: null, error: api.errorMessage(err, 'Yanıt taslağı hazırlanamadı. “Yeniden yazın”a basarak tekrar deneyin.') });
      }
    },
    [review, businessName]
  );

  useEffect(() => {
    (async () => {
      await generate('samimi');
    })();
  }, [generate]);

  const copy = async () => {
    await navigator.clipboard.writeText(state.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Sheet
      title="Yanıt taslağı"
      onClose={onClose}
      footer={
        <>
          <Button variant="quiet" icon={RotateCw} onClick={() => generate(tone)} disabled={state.loading}>Yeniden yazın</Button>
          <Button variant="primary" icon={copied ? Check : Copy} onClick={copy} disabled={!state.text || state.loading}>
            {copied ? 'Kopyalandı' : 'Kopyalayın'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <blockquote className="rounded-[14px] bg-surface-2 px-4 py-3">
          <div className="flex items-center gap-2 text-[13px]">
            <span className="font-medium text-label">{review.author}</span>
            {review.rating != null && <Stars value={review.rating} size={11} />}
          </div>
          <p className="mt-1 text-[14px] leading-relaxed text-label-2">{review.comment || 'Yalnızca puan verilmiş.'}</p>
        </blockquote>

        <SegmentedControl
          label="Yanıt tonu"
          value={tone}
          onChange={(t) => {
            setTone(t);
            generate(t);
          }}
          className="w-full"
          options={[
            { value: 'samimi', label: 'Samimi' },
            { value: 'resmi', label: 'Resmi' },
          ]}
        />

        {state.loading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ) : state.error ? (
          <p className="text-[14px] text-negative">{state.error}</p>
        ) : (
          <label className="block">
            <span className="sr-only">Yanıt taslağı</span>
            <textarea
              value={state.text}
              onChange={(e) => setState((s) => ({ ...s, text: e.target.value }))}
              rows={8}
              className="w-full resize-y rounded-xl border border-separator bg-surface-2 px-3.5 py-3 text-[14px] leading-relaxed text-label focus:border-tint focus:outline-none"
            />
          </label>
        )}
        <p className="text-[12px] leading-relaxed text-label-3">
          {state.source === 'gemini'
            ? 'Taslak yapay zekâ ile bu yoruma özel hazırlandı. Göndermeden önce okuyup düzenleyin.'
            : 'Taslak, yorumun puanına ve şikâyet edilen konuya göre hazırlandı. Göndermeden önce okuyup düzenleyin.'}{' '}
          Mekanly yanıtı hiçbir yere göndermez; kopyalayıp Google’da kendiniz paylaşırsınız.
        </p>
      </div>
    </Sheet>
  );
};

/* ------------------------------------------------------------------ */
/* YORUMLAR                                                            */
/* ------------------------------------------------------------------ */

// Arama için: Türkçe küçük harfe çevirir (İ→i, I→ı), sonra Türkçe harfleri sadeleştirir.
// Böylece "ISLAK", "ıslak" ve "islak" aynı yorumu bulur; Türkçe klavyesi olmayan da arayabilir.
const TR_FOLD = { ı: 'i', ç: 'c', ğ: 'g', ö: 'o', ş: 's', ü: 'u' };
const normalizeForSearch = (s) =>
  s
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // â, î, û gibi şapkaları kaldırır
    .replace(/[ıçğöşü]/g, (ch) => TR_FOLD[ch]);

export const ReviewsSection = ({ analysis, businessName, initialFilter = 'all' }) => {
  const [filter, setFilter] = useState(initialFilter);
  const [replyTo, setReplyTo] = useState(null);
  const reviews = useMemo(() => analysis.analyzed_reviews || [], [analysis]);
  const counts = useMemo(
    () => ({
      all: reviews.length,
      positive: reviews.filter((r) => r.sentiment_label === 'positive').length,
      neutral: reviews.filter((r) => r.sentiment_label === 'neutral').length,
      negative: reviews.filter((r) => r.sentiment_label === 'negative').length,
    }),
    [reviews]
  );
  const [query, setQuery] = useState('');
  const needle = normalizeForSearch(query.trim());
  const visible = reviews.filter(
    (r) =>
      (filter === 'all' || r.sentiment_label === filter) &&
      (!needle || normalizeForSearch(`${r.comment || ''} ${r.author || ''}`).includes(needle))
  );
  const keywords = analysis.keywords || [];

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Card className="order-2 lg:order-1">
        <div className="flex flex-col gap-3 px-5 pt-5 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="headline text-label">Yorumlar</h2>
          <SegmentedControl
            size="sm"
            label="Yorumları duyguya göre filtreleyin"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'Tümü', count: counts.all },
              { value: 'positive', label: 'Olumlu', count: counts.positive },
              { value: 'neutral', label: 'Nötr', count: counts.neutral },
              { value: 'negative', label: 'Olumsuz', count: counts.negative },
            ]}
          />
        </div>
        <div className="px-5 pb-4">
          <TextField
            id="review-search"
            type="search"
            aria-label="Yorumlarda arayın"
            placeholder="Kelime ya da müşteri adı arayın"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
          {needle && (
            <p className="mt-2 text-[13px] text-label-2" role="status">
              {nf.format(visible.length)} yorum bulundu
            </p>
          )}
        </div>
        {visible.length ? (
          <ul>
            {visible.map((r, i) => {
              const pol = POLARITY[r.sentiment_label] || POLARITY.neutral;
              return (
                <li key={`${r.author}-${i}`} className="border-t border-separator px-5 py-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-control text-[14px] font-semibold text-label-2" aria-hidden="true">
                      {(r.author || '?').charAt(0).toLocaleUpperCase('tr-TR')}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="text-[14px] font-medium text-label">{r.author}</p>
                        {r.rating != null && <Stars value={r.rating} size={11} />}
                        {r.source === 'qr' && <Badge tone="tint">QR</Badge>}
                        <span className="text-[12px] text-label-3">{r.time}</span>
                        <span className="ml-auto inline-flex items-center gap-1.5 text-[12px] text-label-2">
                          <span className="h-2 w-2 rounded-full" style={{ background: pol.color }} aria-hidden="true" />
                          {pol.label}
                        </span>
                      </div>
                      <p className="mt-1.5 max-w-[68ch] text-[14px] leading-relaxed text-label">
                        {r.comment || <span className="text-label-3">Yorum metni yok, yalnızca puan verilmiş.</span>}
                      </p>
                      <button
                        type="button"
                        onClick={() => setReplyTo(r)}
                        className="press mt-2 inline-flex items-center gap-1.5 rounded-full bg-control px-3 py-1 text-[13px] font-medium text-tint hover:bg-control-strong"
                      >
                        <Reply size={14} aria-hidden="true" /> Yanıt önerin
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : needle ? (
          <EmptyState
            icon={Search}
            title="Bu aramayla eşleşen yorum yok"
            action={<Button variant="secondary" size="sm" onClick={() => setQuery('')}>Aramayı temizleyin</Button>}
          >
            Farklı bir kelime deneyin{filter !== 'all' && ' ya da “Tümü” filtresini seçin'}.
          </EmptyState>
        ) : (
          <EmptyState icon={MessageSquareText} title="Bu filtrede yorum yok">Başka bir duygu seçmeyi deneyin.</EmptyState>
        )}
      </Card>

      <div className="order-1 space-y-4 lg:order-2">
        <Card>
          <CardHeader icon={MessageSquareText} color="green" title="Anahtar kelimeler" subtitle="En sık geçen kelimeler ve tonu" />
          <div className="px-5 pb-5">
            {keywords.length ? (
              <HBarList
                caption="Anahtar kelime sıklığı"
                unit="kez"
                valueColumn="Geçme sayısı"
                legend={['positive', 'neutral', 'negative']
                  .filter((t) => keywords.some((k) => k.type === t))
                  .map((t) => ({ label: POLARITY[t].label, color: POLARITY[t].color }))}
                rows={keywords.map((k) => ({
                  label: k.word,
                  value: k.count,
                  color: (POLARITY[k.type] || POLARITY.neutral).color,
                  hint: (POLARITY[k.type] || POLARITY.neutral).label,
                }))}
              />
            ) : (
              <p className="text-[13px] text-label-3">Yorum metinlerinden anahtar kelime çıkarılamadı.</p>
            )}
          </div>
        </Card>
      </div>
      {replyTo && <ReplySheet review={replyTo} businessName={businessName} onClose={() => setReplyTo(null)} />}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* RAKİPLER                                                            */
/* ------------------------------------------------------------------ */
import { DEMO_BUSINESS, DEMO_COMPETITORS } from '../../services/demo';

export const CompetitorsSection = ({ business, competitor, onRetry }) => {
  const isDemo = business.name === DEMO_BUSINESS;
  const activeCompetitor = isDemo ? DEMO_COMPETITORS : competitor;

  if (!isDemo && business.source !== 'google') {
    return (
      <Card>
        <EmptyState icon={Trophy} color="orange" title="Rakipler için Google hesabı bağlantısı gerekiyor">
          Rakipler, işletmenizin Google Haritalar konumuna göre bulunur. Giriş ekranında işletmenizi Google aramasıyla
          seçtiğinizde bu bölüm kendiliğinden dolar.
        </EmptyState>
      </Card>
    );
  }

  if (activeCompetitor.status === 'loading' || activeCompetitor.status === 'idle') {
    return (
      <Card className="p-5">
        <p className="mb-4 text-[13px] text-label-2">Yakındaki rakipler bulunuyor ve yorumları inceleniyor…</p>
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-6 w-6 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-12" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (activeCompetitor.status !== 'ready' || !activeCompetitor.ranking?.length) {
    return (
      <Card>
        <EmptyState
          icon={KeyRound}
          color="gray"
          title={activeCompetitor.status === 'error' ? 'Rakipler şu an yüklenemiyor' : 'Yakında rakip bulunamadı'}
          action={onRetry && <Button variant="secondary" onClick={onRetry}>Tekrar deneyin</Button>}
        >
          {activeCompetitor.status === 'error'
            ? 'Birkaç dakika sonra tekrar deneyin.'
            : 'Çevrenizde karşılaştırılacak benzer bir işletme bulunamadı.'}
        </EmptyState>
      </Card>
    );
  }

  const ranking = activeCompetitor.ranking;
  const me = ranking.find((c) => c.is_target);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatTile label="Bölgedeki sıranız" value={me ? `${me.rank}.` : '—'} detail={`${ranking.length} işletme arasında, Google puanına göre`} />
        <StatTile label="Puanınız" value={me ? rf.format(me.rating) : '—'} detail="Google puanı" />
        <StatTile
          label="Bölge ortalaması"
          value={rf.format(ranking.reduce((s, c) => s + (c.rating || 0), 0) / ranking.length)}
          detail="Rakipler dahil"
        />
      </div>

      <Card>
        <CardHeader
          icon={Trophy}
          color="orange"
          title="Bölge sıralaması"
          subtitle="Yakındaki benzer işletmeler, Google puanına göre"
          right={isDemo && <Badge tone="neutral">Örnek veri</Badge>}
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-[14px]">
            <thead>
              <tr className="border-y border-separator text-[12px] text-label-2">
                <th scope="col" className="w-12 py-2 pl-5 font-medium">Sıra</th>
                <th scope="col" className="py-2 font-medium">İşletme</th>
                <th scope="col" className="py-2 font-medium text-right pr-4">Puan</th>
                <th scope="col" className="py-2 font-medium">Övülen</th>
                <th scope="col" className="py-2 pr-5 font-medium">Şikâyet edilen</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((c) => (
                <tr
                  key={c.id || c.name}
                  className={cx('border-b border-separator align-top last:border-0', c.is_target && 'bg-[color-mix(in_srgb,var(--ui-tint)_7%,transparent)]')}
                >
                  <td className="py-3 pl-5 text-label-2 tnum">{c.rank}</td>
                  <td className="py-3 pr-4">
                    <span className="font-medium text-label">{c.name}</span>
                    {c.is_target && <Badge tone="tint" className="ml-2">Siz</Badge>}
                  </td>
                  <td className="py-3 pr-4 text-right text-label tnum">{rf.format(c.rating)}</td>
                  <td className="py-3 pr-4 text-[13px] text-label-2">{(c.pros || []).join(', ') || '—'}</td>
                  <td className="py-3 pr-5 text-[13px] text-label-2">{(c.cons || []).join(', ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {activeCompetitor.summary && (
        <Card>
          <CardHeader
            icon={Sparkles}
            color="purple"
            title="Bölge değerlendirmesi"
            subtitle={activeCompetitor.source === 'gemini' ? 'Yapay zekâ ile yorumlardan çıkarıldı' : 'Puanlar ve yorumlardaki ifadelerden otomatik çıkarıldı'}
          />
          <p className="max-w-[72ch] whitespace-pre-wrap px-5 pb-5 text-[14px] leading-relaxed text-label">{activeCompetitor.summary}</p>
        </Card>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* AKSİYON PLANI                                                       */
/* ------------------------------------------------------------------ */
export const ActionsSection = ({ actions, source, onToggle }) => {
  const done = actions.filter((a) => a.done).length;
  const share = actions.length ? Math.round((done / actions.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[13px] text-label-2">İlerleme</p>
            <p className="mt-1 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-label">
              {done} / {actions.length}
              <span className="ml-2 text-[15px] font-normal text-label-2">öneri tamamlandı</span>
            </p>
          </div>
          <span className="text-[15px] font-medium text-label-2 tnum">%{share}</span>
        </div>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-viz-track"
          role="progressbar"
          aria-valuenow={share}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Yapılacaklar ilerlemesi"
        >
          <div className="h-full rounded-full bg-tint transition-[width] duration-300" style={{ width: `${share}%` }} />
        </div>
        <p className="mt-3 text-[12px] text-label-3">
          {source === 'gemini'
            ? 'Öneriler yapay zekâ ile yorumlarınıza göre hazırlandı.'
            : 'Öneriler yorumlarınıza göre hazırlandı.'}
        </p>
      </Card>

      <Card as="ul" aria-label="Öneriler">
        {actions.map((a) => {
          const p = PRIORITY[a.type] || PRIORITY.info;
          return (
            <li key={a.id} className="border-t border-separator first:border-0">
              <label className="flex cursor-pointer items-start gap-3.5 px-5 py-4 transition-colors hover:bg-[color-mix(in_srgb,var(--ui-control)_50%,transparent)]">
                <input
                  type="checkbox"
                  checked={a.done}
                  onChange={() => onToggle(a.id)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cx(
                    'press mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-tint',
                    a.done ? 'border-tint bg-tint text-on-tint' : 'border-label-3'
                  )}
                >
                  {a.done && <Check size={14} strokeWidth={3} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className={cx('text-[15px] font-medium transition-colors', a.done ? 'text-label-3 line-through' : 'text-label')}>
                      {a.title}
                    </span>
                    {!a.done && <Badge tone={p.tone} icon={p.icon}>{p.label}</Badge>}
                  </span>
                  <span className={cx('mt-1 block max-w-[68ch] text-[14px] leading-relaxed', a.done ? 'text-label-3' : 'text-label-2')}>
                    {a.text}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </Card>
    </div>
  );
};

export const NAV_ITEMS = [
  { value: 'overview', label: 'Genel bakış' },
  { value: 'reviews', label: 'Yorumlar' },
  { value: 'feedback', label: 'QR geri bildirimi' },
  { value: 'competitors', label: 'Rakipler' },
  { value: 'actions', label: 'Yapılacaklar' },
];

export { ListChecks, MessageSquareText, Trophy };
