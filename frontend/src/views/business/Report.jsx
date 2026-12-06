import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { LogoMark } from '../../ui/Brand';
import { weekRange } from './WeeklySummary';

const nf = new Intl.NumberFormat('tr-TR');
const rf = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dateLong = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

const Section = ({ title, children }) => (
  <section className="avoid-break mt-7">
    <h2 className="mb-3 border-b border-[#d2d2d7] pb-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#4f46e5]">{title}</h2>
    {children}
  </section>
);

const Box = ({ label, value, note }) => (
  <div className="rounded-[10px] border border-[#e5e5ea] px-3.5 py-3">
    <p className="text-[11px] text-[#6e6e73]">{label}</p>
    <p className="mt-0.5 text-[22px] font-bold leading-tight text-[#1d1d1f]">{value}</p>
    {note && <p className="text-[10px] text-[#86868b]">{note}</p>}
  </div>
);

const Th = ({ children, right }) => <th className={`py-1.5 font-medium text-[#6e6e73] ${right ? 'text-right' : 'text-left'}`}>{children}</th>;
const Td = ({ children, right, strong }) => (
  <td className={`border-t border-[#e5e5ea] py-1.5 ${right ? 'text-right' : ''} ${strong ? 'font-semibold' : ''}`}>{children}</td>
);

/**
 * Yazdırılabilir işletme raporu. Açıldığında tarayıcının yazdırma penceresini açar;
 * kullanıcı "PDF olarak kaydet"i seçerek raporu indirir. Her zaman açık temada basılır.
 */
export const PrintReport = ({ business, analysis, actions, competitor, weekly, onDone }) => {
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = `SentiMap raporu - ${business.name}`; // PDF dosya adı olarak önerilir
    const t = setTimeout(() => {
      window.print();
      document.title = prevTitle;
      doneRef.current();
    }, 120);
    return () => {
      clearTimeout(t);
      document.title = prevTitle;
    };
  }, [business.name]);

  const dist = analysis.distribution;
  const positiveShare = dist.total ? Math.round((dist.positive / dist.total) * 100) : 0;
  const liked = (analysis.keywords || []).filter((k) => k.type === 'positive');
  const disliked = (analysis.keywords || []).filter((k) => k.type === 'negative');
  const negatives = (analysis.analyzed_reviews || []).filter((r) => r.sentiment_label === 'negative').slice(0, 5);
  const ranking = competitor?.status === 'ready' ? competitor.ranking : null;

  return createPortal(
    <div className="ui print-report" data-theme="light">
      <div className="text-[12px] leading-relaxed text-[#1d1d1f]" style={{ fontFamily: '-apple-system, "Segoe UI", Inter, system-ui, sans-serif' }}>
        <header className="flex items-center justify-between border-b-2 border-[#4f46e5] pb-3">
          <span className="flex items-center gap-2">
            <LogoMark size={26} />
            <span className="text-[16px] font-semibold">SentiMap</span>
          </span>
          <span className="text-right text-[11px] text-[#6e6e73]">
            İşletme raporu
            <br />
            {dateLong.format(new Date())}
          </span>
        </header>

        <div className="mt-5">
          <h1 className="text-[26px] font-bold tracking-[-0.02em]">{business.name}</h1>
          <p className="text-[12px] text-[#6e6e73]">
            {[business.category, business.address].filter(Boolean).join(' · ')}
          </p>
          <p className="mt-1 text-[11px] text-[#86868b]">
            Bu rapor {nf.format(dist.total)} müşteri yorumundan otomatik olarak hazırlanmıştır.
          </p>
        </div>

        <Section title="Özet">
          <div className="grid grid-cols-4 gap-3">
            <Box label="Memnuniyet puanı" value={`${analysis.overall_sentiment_score} / 100`} />
            <Box label="Olumlu yorum oranı" value={`%${positiveShare}`} note={`${nf.format(dist.positive)} olumlu`} />
            <Box label="Olumsuz yorum" value={nf.format(dist.negative)} note={`${nf.format(dist.neutral)} nötr`} />
            <Box
              label="Google puanı"
              value={business.rating != null ? rf.format(business.rating) : '—'}
              note={business.totalRatings ? `${nf.format(business.totalRatings)} değerlendirme` : 'Google’a bağlı değil'}
            />
          </div>
        </Section>

        {weekly?.hasDates && (
          <Section title="Dönemsel karşılaştırma">
            <table className="w-full border-collapse text-[12px]">
              <thead>
                <tr><Th>Dönem</Th><Th right>Yorum</Th><Th right>Olumsuz</Th><Th right>Ortalama puan</Th></tr>
              </thead>
              <tbody>
                {[
                  [`Bu hafta (${weekRange(weekly)})`, weekly.week],
                  ['Geçen hafta', weekly.prev],
                  ['Son 30 gün', weekly.month],
                ].map(([label, s]) => (
                  <tr key={label}>
                    <Td>{label}</Td>
                    <Td right>{s.count}</Td>
                    <Td right>{s.negative}</Td>
                    <Td right>{s.avgRating != null ? rf.format(s.avgRating) : '—'}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
            {weekly.complaint && <p className="mt-2 text-[12px]">Bu haftanın en sık şikâyeti: <b>{weekly.complaint}</b></p>}
          </Section>
        )}

        {analysis.aspects?.length > 0 && (
          <Section title="Konulara göre puanlar (10 üzerinden)">
            <div className="space-y-2">
              {analysis.aspects.map((a) => (
                <div key={a.key} className="grid grid-cols-[6.5rem_1fr_2.5rem_7rem] items-center gap-3">
                  <span className="font-medium">{a.label}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-[#ececf0]">
                    <span className="block h-full rounded-full bg-[#4f46e5]" style={{ width: `${((a.score ?? 0) / 10) * 100}%` }} />
                  </span>
                  <span className="text-right font-semibold">{a.score != null ? rf.format(a.score) : '—'}</span>
                  <span className="text-right text-[11px] text-[#86868b]">{a.mentions} kez bahsedildi</span>
                </div>
              ))}
            </div>
          </Section>
        )}

        <Section title="Müşterilerin söyledikleri">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="mb-1 font-semibold text-[#248a3d]">Beğenilenler</p>
              <p>{liked.length ? liked.map((k) => `${k.word} (${k.count})`).join(', ') : 'Belirgin bir övgü ifadesi yok.'}</p>
            </div>
            <div>
              <p className="mb-1 font-semibold text-[#d70015]">Şikâyet edilenler</p>
              <p>{disliked.length ? disliked.map((k) => `${k.word} (${k.count})`).join(', ') : 'Belirgin bir şikâyet ifadesi yok.'}</p>
            </div>
          </div>
        </Section>

        {actions.length > 0 && (
          <Section title={`Yapılacaklar (${actions.filter((a) => a.done).length}/${actions.length} tamamlandı)`}>
            <ul className="space-y-2">
              {actions.map((a) => (
                <li key={a.id} className="flex gap-2.5">
                  <span className="mt-[1px] inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-[#86868b] text-[10px] font-bold text-[#4f46e5]">
                    {a.done ? '✓' : ''}
                  </span>
                  <span>
                    <b>{a.title}</b> – {a.text}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {ranking && (
          <Section title="Bölgedeki rakipler">
            <table className="w-full border-collapse text-[12px]">
              <thead>
                <tr><Th>Sıra</Th><Th>İşletme</Th><Th right>Google puanı</Th><Th right>Değerlendirme sayısı</Th></tr>
              </thead>
              <tbody>
                {ranking.map((b) => (
                  <tr key={b.id}>
                    <Td strong={b.is_target}>{b.rank}</Td>
                    <Td strong={b.is_target}>{b.name}{b.is_target ? ' (siz)' : ''}</Td>
                    <Td right strong={b.is_target}>{b.rating != null ? rf.format(b.rating) : '—'}</Td>
                    <Td right>{b.total_ratings != null ? nf.format(b.total_ratings) : '—'}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
            {competitor.summary && <p className="mt-2.5 text-[12px] text-[#3a3a3c]">{competitor.summary}</p>}
          </Section>
        )}

        {negatives.length > 0 && (
          <Section title="Yanıt bekleyebilecek olumsuz yorumlar">
            <ul className="space-y-2.5">
              {negatives.map((r, i) => (
                <li key={i} className="avoid-break rounded-[8px] bg-[#f5f5f7] px-3 py-2">
                  <p className="text-[11px] text-[#6e6e73]">
                    {r.author}
                    {r.rating != null && ` · ${r.rating} yıldız`}
                    {r.time && ` · ${r.time}`}
                  </p>
                  <p>{r.comment}</p>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <footer className="mt-8 border-t border-[#d2d2d7] pt-2 text-[10px] text-[#86868b]">
          Bu rapor SentiMap tarafından müşteri yorumlarından otomatik olarak oluşturulmuştur. Puanlar yorum metinlerine dayalıdır ve yön göstermek içindir.
        </footer>
      </div>
    </div>,
    document.body
  );
};
