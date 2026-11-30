import { useState } from 'react';
import { MapPin, Route } from 'lucide-react';
import { SegmentedControl, cx } from '../../ui/ui';
import { TripPlanner } from './trip/TripPlanner';
import { PlaceExplorer } from './PlaceExplorer';

const SECTIONS = [
  { value: 'trip', label: 'Gezi Planla', icon: Route, subtitle: 'Tercihlerinize göre yapay zekâ destekli gezi rotası' },
  { value: 'places', label: 'Mekan Keşfet', icon: MapPin, subtitle: 'Yakındaki mekanlar ve müşteri yorumlarının özeti' },
];

export const CustomerPanel = ({ currentUser, isLoaded }) => {
  const [section, setSection] = useState(() => localStorage.getItem('sentimap_customer_section') || 'trip');
  const go = (value) => {
    setSection(value);
    localStorage.setItem('sentimap_customer_section', value);
  };
  const current = SECTIONS.find((s) => s.value === section) || SECTIONS[0];
  const firstName = (currentUser?.name || '').split(' ')[0];

  return (
    <div className="mx-auto flex w-full max-w-6xl gap-8 px-4 py-6 md:px-8 md:py-10">
      <nav aria-label="Müşteri paneli" className="sticky top-20 hidden w-52 shrink-0 self-start lg:block">
        <ul className="space-y-0.5">
          {SECTIONS.map((item) => {
            const active = section === item.value;
            return (
              <li key={item.value}>
                <button
                  type="button"
                  onClick={() => go(item.value)}
                  aria-current={active ? 'page' : undefined}
                  className={cx(
                    'press flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-[14px] font-medium',
                    active ? 'bg-control text-label' : 'text-label-2 hover:bg-control hover:text-label'
                  )}
                >
                  <item.icon size={17} strokeWidth={1.9} className={active ? 'text-tint' : ''} aria-hidden="true" />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="min-w-0 flex-1">
        <header className="mb-6">
          {firstName && <p className="mb-1 text-[13px] text-label-2">Merhaba, {firstName}</p>}
          <h1 className="title-large text-label">{current.label}</h1>
          <p className="mt-1 text-[15px] text-label-2">{current.subtitle}</p>
        </header>

        <div className="mb-5 lg:hidden">
          <SegmentedControl label="Bölüm" value={section} onChange={go} options={SECTIONS} className="w-full" />
        </div>

        {section === 'trip' ? <TripPlanner isLoaded={isLoaded} /> : <PlaceExplorer isLoaded={isLoaded} />}
      </div>
    </div>
  );
};
