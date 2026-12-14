import { Monitor, Sun, Moon } from 'lucide-react';

const OPTIONS = [
  { value: 'system', label: 'Sistem', icon: Monitor },
  { value: 'light', label: 'Açık', icon: Sun },
  { value: 'dark', label: 'Koyu', icon: Moon },
];

export const ThemeSwitch = ({ theme, onChange }) => (
  <div role="radiogroup" aria-label="Görünüm" className="flex h-8 items-center rounded-full bg-control p-0.5">
    {OPTIONS.map(({ value, label, icon: Icon }) => {
      const active = theme === value;
      return (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={active}
          aria-label={`${label} görünüm`}
          title={`${label} görünüm`}
          onClick={() => onChange(value)}
          className={`press flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-200 ${
            active ? 'bg-surface text-label shadow-sm' : 'text-label-2 hover:text-label'
          }`}
        >
          <Icon size={14} strokeWidth={2} aria-hidden="true" />
        </button>
      );
    })}
  </div>
);
