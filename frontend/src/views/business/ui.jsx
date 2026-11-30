import { useLayoutEffect, useRef, useState } from 'react';

// Küçük yardımcı: koşullu sınıf birleştirme
export const cx = (...parts) => parts.filter(Boolean).join(' ');

export const Card = ({ className, children, as: Tag = 'section', ...rest }) => (
  <Tag className={cx('card', className)} {...rest}>
    {children}
  </Tag>
);

export const CardHeader = ({ title, subtitle, accessory }) => (
  <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3">
    <div className="min-w-0">
      <h2 className="headline text-label">{title}</h2>
      {subtitle && <p className="mt-0.5 text-[13px] leading-snug text-label-2">{subtitle}</p>}
    </div>
    {accessory && <div className="shrink-0">{accessory}</div>}
  </div>
);

const buttonVariants = {
  primary: 'bg-tint text-on-tint hover:brightness-110',
  secondary: 'bg-control text-tint hover:bg-control-strong',
  plain: 'text-tint hover:bg-control',
  quiet: 'text-label-2 hover:bg-control hover:text-label',
};

export const Button = ({ variant = 'secondary', size = 'md', className, icon: Icon, children, ...rest }) => (
  <button
    type="button"
    className={cx(
      'press inline-flex items-center justify-center gap-1.5 rounded-full font-medium select-none',
      'disabled:opacity-40 disabled:pointer-events-none',
      size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-10 px-4 text-[15px]',
      buttonVariants[variant],
      className
    )}
    {...rest}
  >
    {Icon && <Icon size={size === 'sm' ? 15 : 17} strokeWidth={2} aria-hidden="true" />}
    {children}
  </button>
);

/**
 * Segmented control — HIG: yakından ilişkili görünümler arasında geçiş için.
 * Seçim göstergesi yalnızca transform ile kayar; içerik geçişi animasyonsuzdur (sık kullanılır).
 */
export const SegmentedControl = ({ options, value, onChange, label, className, size = 'md' }) => {
  const listRef = useRef(null);
  const [thumb, setThumb] = useState({ x: 0, w: 0, animate: false });

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const active = list.querySelector('[aria-checked="true"]');
      // İlk ölçümde animasyon yok (göstergenin 0'dan büyümesini önler); sonraki seçimlerde kayar
      if (active) setThumb((t) => ({ x: active.offsetLeft, w: active.offsetWidth, animate: t.w > 0 }));
    };
    measure();
    // Düğme genişlikleri yazı tipi yüklenince değişebilir: her birini ayrıca izle
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    list.querySelectorAll('[role="radio"]').forEach((el) => ro.observe(el));
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [value, options.length]);

  const onKeyDown = (e) => {
    const i = options.findIndex((o) => o.value === value);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = options[(i + (e.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length];
      onChange(next.value);
      requestAnimationFrame(() => listRef.current?.querySelector('[aria-checked="true"]')?.focus());
    }
  };

  return (
    <div
      ref={listRef}
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cx('relative inline-flex rounded-[10px] bg-control p-0.5', className)}
    >
      <span
        aria-hidden="true"
        className={cx(
          thumb.animate && 'segment-thumb',
          'absolute top-0.5 bottom-0.5 left-0 rounded-[8px] bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.12),0_1px_1px_rgba(0,0,0,0.04)]'
        )}
        style={{ width: thumb.w, transform: `translateX(${thumb.x}px)` }}
      />
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={cx(
              'relative z-[1] flex-1 whitespace-nowrap rounded-[8px] font-medium transition-colors duration-150',
              size === 'sm' ? 'px-3 py-1 text-[13px]' : 'px-4 py-1.5 text-[14px]',
              active ? 'text-label' : 'text-label-2 hover:text-label'
            )}
          >
            {o.label}
            {o.count != null && <span className="ml-1 text-label-3 tnum">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
};

const toneStyles = {
  positive: 'text-positive bg-[color-mix(in_srgb,var(--ui-green)_12%,transparent)]',
  negative: 'text-negative bg-[color-mix(in_srgb,var(--ui-red)_12%,transparent)]',
  caution: 'text-caution bg-[color-mix(in_srgb,var(--ui-orange)_12%,transparent)]',
  neutral: 'text-label-2 bg-control',
  tint: 'text-tint bg-[color-mix(in_srgb,var(--ui-tint)_12%,transparent)]',
};

// Durum rozeti: renk asla tek başına anlam taşımaz — her zaman metin (ve varsa ikon) ile
export const Badge = ({ tone = 'neutral', icon: Icon, children, className }) => (
  <span
    className={cx(
      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium whitespace-nowrap',
      toneStyles[tone],
      className
    )}
  >
    {Icon && <Icon size={12} strokeWidth={2.25} aria-hidden="true" />}
    {children}
  </span>
);

export const Skeleton = ({ className }) => <div className={cx('skeleton', className)} aria-hidden="true" />;

export const EmptyState = ({ icon: Icon, title, children, action }) => (
  <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
    {Icon && (
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-control text-label-2">
        <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
      </div>
    )}
    <h3 className="headline text-label">{title}</h3>
    {children && <p className="mt-1 max-w-[42ch] text-[14px] leading-relaxed text-label-2">{children}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const Stars = ({ value, size = 12 }) => (
  <span className="inline-flex items-center gap-px" role="img" aria-label={`5 üzerinden ${value} yıldız`}>
    {Array.from({ length: 5 }).map((_, i) => (
      <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
          fill={i < Math.round(value) ? 'var(--ui-star)' : 'var(--ui-control-strong)'}
        />
      </svg>
    ))}
  </span>
);
