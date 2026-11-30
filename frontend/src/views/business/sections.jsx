import { useMemo, useState } from 'react';
import {
  ArrowRight, Check, CircleAlert, CircleCheck, CircleMinus, Frown, KeyRound, ListChecks,
  MessageSquareText, Smile, Star, Sparkles, Trophy, TriangleAlert,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader, EmptyState, HeroCard, IconTile, SegmentedControl, Skeleton, Stars, cx } from '../../ui/ui';
import { HBarList, POLARITY, SentimentSplitBar } from '../../ui/charts';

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
            <p className="text-[13px] text-label-2">Duygu skoru</p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="hero-figure text-label">{analysis.overall_sentiment_score}</span>
              <span className="text-[17px] font-medium text-label-3">/ 100</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge tone={verdict.tone} icon={verdict.icon}>{verdict.text}</Badge>
              <span className="text-[13px] text-label-2">
                {nf.format(dist.total)} yorumun %{positiveShare}’i olumlu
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
        <StatTile icon={MessageSquareText} color="blue" label="İncelenen yorum" value={nf.format(dist.total)} detail={business.source === 'google' ? 'Google’ın paylaştığı son yorumlar' : 'Elle eklenen yorumlar'} />
        <StatTile icon={Frown} color="red" label="Olumsuz yorum" value={nf.format(dist.negative)} detail={dist.negative ? 'Yanıt bekleyebilir' : 'Şikâyet yok'} />
        <StatTile icon={ListChecks} color="purple" label="Aksiyon planı" value={`${doneCount}/${actions.length}`} detail="tamamlanan öneri" />
      </div>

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
            title="Sıradaki adımlar"
            subtitle="Aksiyon planından açık öneriler"
            accessory={
              <Button variant="plain" size="sm" onClick={() => onNavigate('actions')}>
                Tümü <ArrowRight size={14} aria-hidden="true" />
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
/* YORUMLAR                                                            */
/* ------------------------------------------------------------------ */
export const ReviewsSection = ({ analysis }) => {
  const [filter, setFilter] = useState('all');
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
  const visible = filter === 'all' ? reviews : reviews.filter((r) => r.sentiment_label === filter);
  const keywords = analysis.keywords || [];

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Card className="order-2 lg:order-1">
        <div className="flex flex-col gap-3 px-5 pt-5 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="headline text-label">Yorumlar</h2>
          <SegmentedControl
            size="sm"
            label="Yorumları duyguya göre filtrele"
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
                        <span className="text-[12px] text-label-3">{r.time}</span>
                        <span className="ml-auto inline-flex items-center gap-1.5 text-[12px] text-label-2">
                          <span className="h-2 w-2 rounded-full" style={{ background: pol.color }} aria-hidden="true" />
                          {pol.label}
                        </span>
                      </div>
                      <p className="mt-1.5 max-w-[68ch] text-[14px] leading-relaxed text-label">
                        {r.comment || <span className="text-label-3">Yorum metni yok, yalnızca puan verilmiş.</span>}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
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
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* RAKİPLER                                                            */
/* ------------------------------------------------------------------ */
export const CompetitorsSection = ({ business, competitor, onRetry }) => {
  if (business.source !== 'google') {
    return (
      <Card>
        <EmptyState icon={Trophy} color="orange" title="Rakip analizi için Google kaydı gerekli">
          Rakipler, işletmenizin Google Haritalar konumuna göre bulunur. Giriş ekranında işletmenizi haritadan
          seçtiğinizde bu bölüm otomatik dolar.
        </EmptyState>
      </Card>
    );
  }

  if (competitor.status === 'loading' || competitor.status === 'idle') {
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

  if (competitor.status !== 'ready' || !competitor.ranking?.length) {
    return (
      <Card>
        <EmptyState
          icon={KeyRound}
          color="gray"
          title="Rakip analizi şu an yapılamıyor"
          action={onRetry && <Button variant="secondary" onClick={onRetry}>Tekrar dene</Button>}
        >
          {competitor.message || 'Yakında karşılaştırılacak işletme bulunamadı.'}
        </EmptyState>
      </Card>
    );
  }

  const ranking = competitor.ranking;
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
        <CardHeader icon={Trophy} color="orange" title="Bölge sıralaması" subtitle="Yakındaki benzer işletmeler, Google puanına göre" />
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

      {competitor.summary && (
        <Card>
          <CardHeader
            icon={Sparkles}
            color="purple"
            title="Bölge değerlendirmesi"
            subtitle={competitor.source === 'gemini' ? 'Gemini tarafından yorumlardan çıkarıldı' : 'Puanlar ve yorumlardaki ifadelerden otomatik çıkarıldı'}
          />
          <p className="max-w-[72ch] whitespace-pre-wrap px-5 pb-5 text-[14px] leading-relaxed text-label">{competitor.summary}</p>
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
          aria-label="Aksiyon planı ilerlemesi"
        >
          <div className="h-full rounded-full bg-tint transition-[width] duration-300" style={{ width: `${share}%` }} />
        </div>
        <p className="mt-3 text-[12px] text-label-3">
          {source === 'gemini'
            ? 'Öneriler Gemini tarafından yorumlarınıza göre üretildi.'
            : 'Öneriler, yorumların genel tonuna göre hazır kurallarla üretildi. Gemini API anahtarı tanımlandığında yorumlarınıza özel öneriler gelir.'}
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
  { value: 'overview', label: 'Genel Bakış' },
  { value: 'reviews', label: 'Yorumlar' },
  { value: 'competitors', label: 'Rakipler' },
  { value: 'actions', label: 'Aksiyon Planı' },
];

export { ListChecks, MessageSquareText, Trophy };
