import { useLayoutEffect, useRef, useState } from 'react';

// Küçük yardımcı: koşullu sınıf birleştirme
export const cx = (...parts) => parts.filter(Boolean).join(' ');

export const Card = ({ className, children, as: Tag = 'section', ...rest }) => (
  <Tag className={cx('card', className)} {...rest}>
    {children}
  </Tag>
);

export const CardHeader = ({ title, subtitle, accessory, icon, color = 'blue' }) => (
  <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3">
    {icon && <IconTile icon={icon} color={color} size={30} className="mt-0.5" />}
    <div className="min-w-0 flex-1">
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
export const SegmentedControl = ({ options, value, onChange, label, className, size = 'md', mobileCols }) => {
  const listRef = useRef(null);
  const [thumb, setThumb] = useState({ x: 0, y: 0, w: 0, h: 0, animate: false });

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const active = list.querySelector('[aria-checked="true"]');
      // İlk ölçümde animasyon yok (göstergenin 0'dan büyümesini önler); sonraki seçimlerde kayar
      if (active) {
        setThumb((t) => ({
          x: active.offsetLeft,
          y: active.offsetTop,
          w: active.offsetWidth,
          h: active.offsetHeight,
          animate: t.w > 0,
        }));
      }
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
      className={cx(
        'relative rounded-[10px] bg-control p-0.5',
        mobileCols ? `grid w-full sm:inline-flex sm:w-auto ${mobileCols}` : 'inline-flex',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          thumb.animate && 'segment-thumb',
          'absolute top-0 left-0 rounded-[8px] bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.12),0_1px_1px_rgba(0,0,0,0.04)]'
        )}
        style={{ width: thumb.w, height: thumb.h, transform: `translate(${thumb.x}px, ${thumb.y}px)` }}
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
              size === 'sm'
                ? 'px-3 py-1 text-[13px]'
                : mobileCols
                  ? 'px-2 py-1.5 text-[13px] sm:px-4 sm:text-[14px]'
                  : 'px-4 py-1.5 text-[14px]',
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

export const EmptyState = ({ icon: Icon, color, title, children, action }) => (
  <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
    {Icon && color && <IconTile icon={Icon} color={color} size={52} className="mb-4" />}
    {Icon && !color && (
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

/** Seçilebilir etiket (çoklu seçim). Seçili durum renk + onay işaretiyle gösterilir. */
export const Chip = ({ selected, onClick, children, icon: Icon }) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    className={cx(
      'press inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[14px] font-medium',
      selected
        ? 'border-transparent bg-tint text-on-tint'
        : 'border-separator bg-surface text-label hover:bg-control'
    )}
  >
    {Icon && <Icon size={15} strokeWidth={2} aria-hidden="true" />}
    {children}
  </button>
);

/** Seçenek kartı (tekli seçim listeleri için): başlık + açıklama. */
export const OptionCard = ({ selected, onClick, title, description, icon: Icon, role = 'radio' }) => (
  <button
    type="button"
    role={role}
    aria-checked={role === 'radio' || role === 'checkbox' ? selected : undefined}
    onClick={onClick}
    className={cx(
      'press flex w-full items-start gap-3 rounded-[14px] border p-3.5 text-left',
      selected
        ? 'border-tint bg-[color-mix(in_srgb,var(--ui-tint)_8%,transparent)]'
        : 'border-separator bg-surface hover:bg-control'
    )}
  >
    {Icon && (
      <span className={cx('mt-0.5 shrink-0', selected ? 'text-tint' : 'text-label-2')}>
        <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
      </span>
    )}
    <span className="min-w-0">
      <span className="block text-[15px] font-medium text-label">{title}</span>
      {description && <span className="mt-0.5 block text-[13px] leading-snug text-label-2">{description}</span>}
    </span>
  </button>
);

export const TextField = ({ label, hint, id, className, ...rest }) => (
  <label htmlFor={id} className={cx('block', className)}>
    {label && <span className="mb-1.5 block text-[13px] font-medium text-label-2">{label}</span>}
    <input
      id={id}
      className="h-11 w-full rounded-xl border border-separator bg-surface-2 px-3.5 text-[15px] text-label placeholder:text-label-3 focus:border-tint focus:outline-none"
      {...rest}
    />
    {hint && <span className="mt-1 block text-[12px] text-label-3">{hint}</span>}
  </label>
);

/**
 * Alt sayfa / iletişim kutusu. Yalnızca açıkken çizin ({open && <Sheet/>}).
 * Esc ve arka plana tıklama kapatır.
 */
export const Sheet = ({ title, onClose, children, footer, labelledBy = 'sheet-title' }) => {
  useLayoutEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="scrim absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="sheet card relative flex max-h-[90vh] w-full max-w-lg flex-col rounded-b-none sm:m-4 sm:rounded-[18px]"
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-2">
          <h2 id={labelledBy} className="title-2 text-label">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="press flex h-8 w-8 items-center justify-center rounded-full bg-control text-label-2 hover:text-label"
            aria-label="Kapat"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-separator px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
};

/**
 * Apple Ayarlar tarzı renkli ikon kutusu.
 * color: blue | green | orange | red | pink | purple | indigo | teal | brown | yellow | gray
 */
export const IconTile = ({ icon: Icon, color = 'blue', size = 28, className }) => (
  <span
    className={cx('icon-tile', className)}
    style={{ '--tile': `var(--sys-${color})`, width: size, height: size, borderRadius: Math.round(size * 0.27) }}
    aria-hidden="true"
  >
    <Icon size={Math.round(size * 0.58)} strokeWidth={2.1} />
  </span>
);

/** Renkli başlık kartı. a / b: iki ışık lekesinin sistem rengi. */
export const HeroCard = ({ a = 'blue', b = 'purple', className, children }) => (
  <section
    className={cx('card hero-surface overflow-hidden', className)}
    style={{ '--hero-a': `var(--sys-${a})`, '--hero-b': `var(--sys-${b})` }}
  >
    {children}
  </section>
);
