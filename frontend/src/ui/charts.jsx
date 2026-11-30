import { useState } from 'react';
import { cx } from './ui';

/*
 * Grafik kuralları (dataviz):
 *  - Kutup (olumlu / nötr / olumsuz) = ıraksak çift: mavi <-> kırmızı, ortası gri.
 *  - İnce işaretler, veri ucunda 4px yuvarlak köşe, tabanda düz köşe; bitişik dolgular arası 2px boşluk.
 *  - Metin asla seri rengini giymez; kimliği yanındaki renkli işaret taşır.
 *  - Her grafikte fareyle üzerine gelme ipucu + tablo görünümü vardır (renk tek başına bilgi taşımaz).
 */

export const POLARITY = {
  positive: { label: 'Olumlu', color: 'var(--viz-pos)' },
  neutral: { label: 'Nötr', color: 'var(--viz-neu)' },
  negative: { label: 'Olumsuz', color: 'var(--viz-neg)' },
};

const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

const Swatch = ({ color }) => (
  <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: color }} aria-hidden="true" />
);

export const Legend = ({ items }) => (
  <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-label-2">
    {items.map((it) => (
      <li key={it.label} className="inline-flex items-center gap-1.5">
        <Swatch color={it.color} />
        {it.label}
      </li>
    ))}
  </ul>
);

const Tooltip = ({ children }) => (
  <span
    role="tooltip"
    className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-label px-2.5 py-1.5 text-[12px] font-medium text-surface opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
  >
    {children}
  </span>
);

// Tablo görünümü: grafik verisinin erişilebilir karşılığı
export const DataTable = ({ caption, columns, rows }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="text-[12px] font-medium text-tint hover:underline"
      >
        {open ? 'Tabloyu gizle' : 'Tablo olarak göster'}
      </button>
      {open && (
        <table className="mt-2 w-full text-left text-[13px]">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-separator text-label-2">
              {columns.map((c, i) => (
                <th key={c} scope="col" className={cx('py-1.5 font-medium', i > 0 && 'text-right')}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri} className="border-b border-separator last:border-0">
                {r.map((cell, ci) => (
                  <td key={ci} className={cx('py-1.5 text-label', ci > 0 && 'text-right tnum')}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

/**
 * Bölümlü çubuk (bir bütünün parçaları): olumlu / nötr / olumsuz yorum payları.
 * 28px yükseklik, her parça kendi bloğu, payı blok içine yazılır (sığarsa).
 */
export const SentimentSplitBar = ({ distribution }) => {
  const total = distribution?.total || 0;
  const parts = ['positive', 'neutral', 'negative']
    .map((key) => ({ key, ...POLARITY[key], value: distribution?.[key] || 0 }))
    .filter((p) => p.value > 0);

  if (!total) return null;

  const summary = parts.map((p) => `${p.label} %${pct(p.value, total)}`).join(', ');

  return (
    <div>
      <div className="flex h-7 w-full gap-[2px]" role="img" aria-label={`Duygu dağılımı: ${summary}`}>
        {parts.map((p) => {
          const share = pct(p.value, total);
          const inkOnFill = p.key === 'neutral' ? 'text-label' : 'text-white';
          return (
            <div
              key={p.key}
              tabIndex={0}
              aria-label={`${p.label}: ${p.value} yorum, %${share}`}
              className="group relative flex h-full items-center rounded-[4px] outline-none"
              style={{ flexGrow: p.value, flexBasis: 0, background: p.color }}
            >
              {share >= 12 && (
                <span className={cx('pl-2 text-[12px] font-semibold tnum', inkOnFill)}>%{share}</span>
              )}
              <Tooltip>
                {p.label} · {p.value} yorum · %{share}
              </Tooltip>
            </div>
          );
        })}
      </div>
      <div className="mt-3">
        <Legend items={parts.map((p) => ({ label: p.label, color: p.color }))} />
      </div>
      <DataTable
        caption="Duygu dağılımı"
        columns={['Duygu', 'Yorum', 'Pay']}
        rows={parts.map((p) => [p.label, p.value, `%${pct(p.value, total)}`])}
      />
    </div>
  );
};

/**
 * Yatay çubuk listesi: büyüklük karşılaştırması (anahtar kelime sıklığı, yıldız dağılımı).
 * rows: [{ label, value, color?, hint? }]
 */
export const HBarList = ({ rows, unit = '', caption, legend, valueColumn = 'Değer' }) => {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div>
      {legend && (
        <div className="mb-3">
          <Legend items={legend} />
        </div>
      )}
      <ul className="space-y-2.5">
        {rows.map((r) => (
          <li
            key={r.label}
            tabIndex={0}
            aria-label={`${r.label}: ${r.value} ${unit}${r.hint ? `, ${r.hint}` : ''}`}
            className="group relative grid grid-cols-[minmax(4.5rem,8rem)_1fr] items-center gap-3 outline-none"
          >
            <span className="truncate text-[13px] text-label">{r.label}</span>
            <div className="flex items-center gap-2">
              <div className="relative h-2.5 flex-1">
                <div
                  className="bar-grow h-full rounded-r-[4px]"
                  style={{
                    width: `${Math.max(2, (r.value / max) * 100)}%`,
                    background: r.color || 'var(--viz-pos)',
                  }}
                />
              </div>
              <span className="w-8 shrink-0 text-right text-[12px] text-label-2 tnum">{r.value}</span>
            </div>
            <Tooltip>
              {r.label} · {r.value} {unit}
              {r.hint ? ` · ${r.hint}` : ''}
            </Tooltip>
          </li>
        ))}
      </ul>
      <DataTable
        caption={caption}
        columns={['', valueColumn]}
        rows={rows.map((r) => [r.hint ? `${r.label} (${r.hint})` : r.label, r.value])}
      />
    </div>
  );
};
