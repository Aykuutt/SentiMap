import { useId } from 'react';
import { cx } from './ui';

/**
 * SentiMap logosu: gülümseyen konum iğnesi. "Müşteri duygusu" + "harita".
 * Renkler marka gradyanından gelir (çivit → mor) ve iki temada da aynıdır.
 */
export const LogoMark = ({ size = 28, className }) => {
  const id = `sm-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={cx('shrink-0', className)} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8.5" fill={`url(#${id})`} />
      <path
        d="M16 6.25a7.75 7.75 0 0 1 7.75 7.75c0 5.3-6.1 11-7.05 11.85a1.05 1.05 0 0 1-1.4 0C14.35 25 8.25 19.3 8.25 14A7.75 7.75 0 0 1 16 6.25z"
        fill="#fff"
      />
      <circle cx="13.3" cy="12.4" r="1.15" fill={`url(#${id})`} />
      <circle cx="18.7" cy="12.4" r="1.15" fill={`url(#${id})`} />
      <path d="M12.6 15.2c1.9 2.2 4.9 2.2 6.8 0" stroke={`url(#${id})`} strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  );
};

export const Logo = ({ size = 28, className, textClassName = 'text-[17px]' }) => (
  <span className={cx('inline-flex items-center gap-2', className)}>
    <LogoMark size={size} />
    <span className={cx('font-semibold tracking-[-0.02em] text-label', textClassName)}>
      Senti<span className="brand-text">Map</span>
    </span>
  </span>
);
