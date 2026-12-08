import { useMemo, useState } from 'react';
import { Bus, CalendarDays, Car, Check, Footprints, GraduationCap, Heart, MapPin, Minus, Plus, Search, Wallet } from 'lucide-react';
import { Button, Card, Chip, IconTile, OptionCard, TextField, cx } from '../../../ui/ui';
import {
  BUDGETS, CITY_CARDS, COMPANIONS, FOOD_CATEGORIES, INTERESTS, POPULAR_CITIES, PROVINCES, TEMPOS, TRANSIT_MODES,
  categoryStyle, findProvince,
} from './data';

const TRANSIT_ICONS = { 'Toplu taşıma': Bus, Yürüyüş: Footprints, 'Araç / taksi': Car };
const STEPS = ['Nereye?', 'Gezinin şekli', 'Bütçe ve ulaşım', 'İlgi alanları'];
const STEP_TILES = [
  { icon: MapPin, color: 'red' },
  { icon: CalendarDays, color: 'blue' },
  { icon: Wallet, color: 'green' },
  { icon: Heart, color: 'pink' },
];

// Kartpostal tarzı şehir kartı
const CityCard = ({ name, selected, onClick }) => {
  const card = CITY_CARDS[name];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cx(
        'press hero-surface relative flex min-h-[5.5rem] flex-col justify-end rounded-[14px] border p-3 text-left',
        selected ? 'border-tint ring-2 ring-tint' : 'border-separator hover:brightness-[0.98]'
      )}
      style={{ '--hero-a': `var(--sys-${card.a})`, '--hero-b': `var(--sys-${card.b})` }}
    >
      {selected && (
        <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-tint text-on-tint">
          <Check size={13} strokeWidth={3} />
        </span>
      )}
      <span className="text-[16px] font-semibold tracking-[-0.01em] text-label">{name}</span>
      <span className="mt-0.5 text-[12px] leading-tight text-label-2">{card.tagline}</span>
    </button>
  );
};

// İkonlu seçim kutusu (ilgi alanları)
const InterestTile = ({ label, selected, onClick }) => {
  const style = categoryStyle(label);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cx(
        'press flex items-center gap-3 rounded-[14px] border p-3 text-left',
        selected ? 'border-tint bg-[color-mix(in_srgb,var(--ui-tint)_8%,transparent)]' : 'border-separator bg-surface hover:bg-control'
      )}
    >
      <IconTile icon={style.icon} color={style.color} size={32} />
      <span className="flex-1 text-[15px] font-medium text-label">{label}</span>
      <span
        className={cx(
          'flex h-5 w-5 items-center justify-center rounded-full border-[1.5px]',
          selected ? 'border-tint bg-tint text-on-tint' : 'border-label-3'
        )}
        aria-hidden="true"
      >
        {selected && <Check size={12} strokeWidth={3} />}
      </span>
    </button>
  );
};

const toggle = (list, value, keepOne = true) =>
  list.includes(value) ? (keepOne && list.length === 1 ? list : list.filter((v) => v !== value)) : [...list, value];

const Section = ({ title, hint, children }) => (
  <fieldset className="space-y-3">
    <legend className="headline text-label">{title}</legend>
    {hint && <p className="-mt-1 text-[13px] text-label-2">{hint}</p>}
    {children}
  </fieldset>
);

export const DEFAULT_PREFS = {
  city_name: '',
  days_count: 2,
  tempo: 'Dengeli',
  companion: 'Yalnız',
  is_student: false,
  budget: 'Dengeli',
  transit_modes: ['Toplu taşıma', 'Yürüyüş'],
  interests: ['Tarih', 'Gastronomi'],
  food_categories: ['Geleneksel Türk'],
  accommodation: '',
};

export const TripQuiz = ({ initial = DEFAULT_PREFS, onComplete, busy }) => {
  const [step, setStep] = useState(0);
  const [prefs, setPrefs] = useState(initial);
  const [query, setQuery] = useState(initial.city_name);
  const set = (patch) => setPrefs((p) => ({ ...p, ...patch }));

  const suggestions = useMemo(() => {
    const q = query.toLocaleLowerCase('tr-TR').trim();
    if (!q || findProvince(query)) return [];
    return PROVINCES.filter((p) => p.name.toLocaleLowerCase('tr-TR').startsWith(q)).slice(0, 6);
  }, [query]);

  const pickCity = (name) => {
    set({ city_name: name });
    setQuery(name);
  };

  const valid = [
    Boolean(findProvince(prefs.city_name)),
    prefs.days_count >= 1,
    prefs.transit_modes.length > 0,
    prefs.interests.length > 0,
  ][step];

  const next = () => {
    if (!valid) return;
    if (step < STEPS.length - 1) setStep(step + 1);
    else {
      const p = findProvince(prefs.city_name);
      onComplete({ ...prefs, city_name: p.name, city_lat: p.lat, city_lng: p.lng });
    }
  };

  return (
    <Card className="rise flex flex-col">
      <div className="px-5 pt-5">
        <div className="flex items-center gap-3">
          <IconTile icon={STEP_TILES[step].icon} color={STEP_TILES[step].color} size={30} />
          <div className="flex flex-1 items-center justify-between text-[13px] text-label-2">
            <span className="font-medium text-label">{STEPS[step]}</span>
            <span>Adım {step + 1} / {STEPS.length}</span>
          </div>
        </div>
        <div className="mt-2 flex gap-1" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span key={s} className={cx('h-1 flex-1 rounded-full transition-colors duration-200', i <= step ? 'bg-tint' : 'bg-control')} />
          ))}
        </div>
      </div>

      <div className="min-h-[22rem] space-y-7 px-5 py-6">
        {step === 0 && (
          <>
            <div>
              <h2 className="title-2 text-label">Nereye gidiyorsunuz?</h2>
              <p className="mt-1 text-[14px] text-label-2">Türkiye’nin 81 ilinden birini seçin.</p>
            </div>
            <div className="relative">
              <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-label-3" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  set({ city_name: e.target.value });
                }}
                onKeyDown={(e) => e.key === 'Enter' && suggestions[0] && pickCity(suggestions[0].name)}
                placeholder="Şehir ara"
                aria-label="Şehir ara"
                className="h-12 w-full rounded-xl border border-separator bg-surface-2 pl-10 pr-3.5 text-[16px] text-label placeholder:text-label-3 focus:border-tint focus:outline-none"
              />
              {suggestions.length > 0 && (
                <ul className="card absolute left-0 right-0 top-full z-10 mt-1.5 overflow-hidden py-1" aria-label="Şehir önerileri">
                  {suggestions.map((p) => (
                    <li key={p.name}>
                      <button
                        type="button"
                        onClick={() => pickCity(p.name)}
                        className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-[15px] text-label hover:bg-control"
                      >
                        <MapPin size={15} className="text-label-3" aria-hidden="true" />
                        {p.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <Section title="Popüler şehirler">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {POPULAR_CITIES.map((c) => (
                  <CityCard key={c} name={c} selected={prefs.city_name === c} onClick={() => pickCity(c)} />
                ))}
              </div>
            </Section>
          </>
        )}

        {step === 1 && (
          <>
            <Section title="Kaç gün kalacaksınız?">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  className="press flex h-10 w-10 items-center justify-center rounded-full bg-control text-label disabled:opacity-40"
                  onClick={() => set({ days_count: Math.max(1, prefs.days_count - 1) })}
                  disabled={prefs.days_count <= 1}
                  aria-label="Bir gün azalt"
                >
                  <Minus size={18} />
                </button>
                <span className="min-w-[5rem] text-center text-[22px] font-semibold text-label tnum" aria-live="polite">
                  {prefs.days_count} gün
                </span>
                <button
                  type="button"
                  className="press flex h-10 w-10 items-center justify-center rounded-full bg-control text-label disabled:opacity-40"
                  onClick={() => set({ days_count: Math.min(14, prefs.days_count + 1) })}
                  disabled={prefs.days_count >= 14}
                  aria-label="Bir gün artır"
                >
                  <Plus size={18} />
                </button>
              </div>
            </Section>
            <Section title="Tempo">
              <div role="radiogroup" aria-label="Tempo" className="grid gap-2 sm:grid-cols-3">
                {TEMPOS.map((t) => (
                  <OptionCard key={t.id} selected={prefs.tempo === t.id} onClick={() => set({ tempo: t.id })} title={t.title} description={t.description} />
                ))}
              </div>
            </Section>
            <Section title="Kiminle?">
              <div className="flex flex-wrap gap-2">
                {COMPANIONS.map((c) => (
                  <Chip key={c} selected={prefs.companion === c} onClick={() => set({ companion: c })}>{c}</Chip>
                ))}
              </div>
            </Section>
            <OptionCard
              role="checkbox"
              icon={GraduationCap}
              selected={prefs.is_student}
              onClick={() => set({ is_student: !prefs.is_student, budget: !prefs.is_student ? 'Ekonomik' : prefs.budget })}
              title="Öğrenciyim"
              description="Öğrenci indirimleri, Müzekart ve ekonomik seçenekler öne çıkarılır."
            />
          </>
        )}

        {step === 2 && (
          <>
            <Section title="Bütçe">
              <div role="radiogroup" aria-label="Bütçe" className="grid gap-2 sm:grid-cols-3">
                {BUDGETS.map((b) => (
                  <OptionCard key={b.id} selected={prefs.budget === b.id} onClick={() => set({ budget: b.id })} title={b.title} description={b.description} />
                ))}
              </div>
            </Section>
            <Section title="Nasıl dolaşacaksınız?" hint="Birden fazla seçebilirsiniz.">
              <div className="flex flex-wrap gap-2">
                {TRANSIT_MODES.map((m) => (
                  <Chip key={m} icon={TRANSIT_ICONS[m]} selected={prefs.transit_modes.includes(m)} onClick={() => set({ transit_modes: toggle(prefs.transit_modes, m) })}>
                    {m}
                  </Chip>
                ))}
              </div>
            </Section>
          </>
        )}

        {step === 3 && (
          <>
            <Section title="Neler ilginizi çeker?" hint="Birden fazla seçebilirsiniz.">
              <div className="grid gap-2 sm:grid-cols-2">
                {INTERESTS.map((i) => (
                  <InterestTile key={i} label={i} selected={prefs.interests.includes(i)} onClick={() => set({ interests: toggle(prefs.interests, i, false) })} />
                ))}
              </div>
            </Section>
            <Section title="Ne yemek istersiniz?">
              <div className="flex flex-wrap gap-2">
                {FOOD_CATEGORIES.map((f) => (
                  <Chip key={f} selected={prefs.food_categories.includes(f)} onClick={() => set({ food_categories: toggle(prefs.food_categories, f) })}>{f}</Chip>
                ))}
              </div>
            </Section>
            <TextField
              id="accommodation"
              label="Nerede kalacaksınız? (isteğe bağlı)"
              placeholder="Örn. Kadıköy, Alsancak"
              value={prefs.accommodation}
              onChange={(e) => set({ accommodation: e.target.value })}
              hint="Rotayı konaklama bölgenize yakın başlatmak için kullanılır."
            />
          </>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-separator px-5 py-4">
        <Button variant="quiet" onClick={() => setStep(step - 1)} disabled={step === 0}>Geri dönün</Button>
        <Button variant="primary" onClick={next} disabled={!valid || busy}>
          {step < STEPS.length - 1 ? 'Devam edin' : busy ? 'Plan hazırlanıyor…' : 'Planı oluşturun'}
        </Button>
      </div>
    </Card>
  );
};
