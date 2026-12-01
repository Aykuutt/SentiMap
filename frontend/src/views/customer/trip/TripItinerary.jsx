import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown, Check, Clock, Copy, GraduationCap, Info, Plus, Share2, TicketCheck, TramFront, Trash2, Utensils,
} from 'lucide-react';
import { Badge, Button, Card, IconTile, Sheet, TextField, cx } from '../../../ui/ui';
import { INTERESTS, categoryStyle } from './data';

const Meta = ({ icon: Icon, children }) =>
  children ? (
    <span className="inline-flex items-center gap-1 text-[13px] text-label-2">
      <Icon size={14} strokeWidth={1.9} aria-hidden="true" />
      {children}
    </span>
  ) : null;

const shareText = (plan, option) =>
  [
    `${plan.city_name} gezi planım — ${option.option_name}`,
    '',
    ...option.itinerary.map((s) => `${s.step}. ${s.name}${s.best_time ? ` (${s.best_time})` : ''}`),
    '',
    'GezginAsistan ile hazırlandı',
  ].join('\n');

const AddStopSheet = ({ onClose, onAdd }) => {
  const [form, setForm] = useState({ name: '', category: INTERESTS[0], best_time: '', duration: '', cost: '', description: '' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <Sheet
      title="Durak ekle"
      onClose={onClose}
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>Vazgeç</Button>
          <Button variant="primary" disabled={!form.name.trim()} onClick={() => onAdd(form)}>Ekle</Button>
        </>
      }
    >
      <div className="space-y-4">
        <TextField id="stop-name" label="Yer adı" placeholder="Örn. Galata Kulesi" value={form.name} onChange={set('name')} autoFocus />
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-label-2">Kategori</span>
          <select
            value={form.category}
            onChange={set('category')}
            className="h-11 w-full rounded-xl border border-separator bg-surface-2 px-3 text-[15px] text-label focus:border-tint focus:outline-none"
          >
            {INTERESTS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-3 gap-3">
          <TextField id="stop-time" label="Saat" placeholder="14:00" value={form.best_time} onChange={set('best_time')} />
          <TextField id="stop-duration" label="Süre" placeholder="1 saat" value={form.duration} onChange={set('duration')} />
          <TextField id="stop-cost" label="Ücret" placeholder="Ücretsiz" value={form.cost} onChange={set('cost')} />
        </div>
        <TextField id="stop-note" label="Not (isteğe bağlı)" placeholder="Burada ne yapılır?" value={form.description} onChange={set('description')} />
        <p className="text-[12px] text-label-3">Elle eklenen durakların konumu bilinmediği için haritada gösterilmez.</p>
      </div>
    </Sheet>
  );
};

export const TripItinerary = ({ plan, preferences, selectedRouteId, onSelectRoute, activeStep, onSelectStep, onUpdateItinerary }) => {
  const option = plan.route_options.find((o) => o.option_id === selectedRouteId) || plan.route_options[0];
  const [adding, setAdding] = useState(false);
  const [undo, setUndo] = useState(null); // { itinerary, name }
  const [copied, setCopied] = useState(false);
  const undoTimer = useRef(null);
  const activeRef = useRef(null);

  useEffect(() => () => clearTimeout(undoTimer.current), []);
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [activeStep]);

  const renumber = (list) => list.map((s, i) => ({ ...s, step: i + 1 }));

  const removeStop = (stop) => {
    const before = option.itinerary;
    onUpdateItinerary(renumber(before.filter((s) => s.step !== stop.step)));
    setUndo({ itinerary: before, name: stop.name });
    clearTimeout(undoTimer.current);
    undoTimer.current = setTimeout(() => setUndo(null), 6000);
  };

  const addStop = (form) => {
    onUpdateItinerary(
      renumber([
        ...option.itinerary,
        {
          ...form,
          name: form.name.trim(),
          latitude: null,
          longitude: null,
          transit_lines: [],
          transportation_to_next: '',
          alternative_restaurants: [],
        },
      ])
    );
    setAdding(false);
  };

  const text = shareText(plan, option);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-4">
      {plan.source === 'demo' && (
        <div className="flex items-start gap-2.5 rounded-[14px] bg-[color-mix(in_srgb,var(--ui-tint)_9%,transparent)] px-4 py-3 text-[13px] leading-relaxed text-label">
          <Info size={16} className="mt-0.5 shrink-0 text-tint" aria-hidden="true" />
          <span>
            <strong className="font-semibold">Demo planı.</strong> İstanbul’un gerçek mekanlarıyla hazırlanmış örnek bir rota.
            Kendi planınız için “Tercihleri düzenle”ye dokunun. Ziyaret saatlerini ve ücretleri gitmeden önce kontrol edin.
          </span>
        </div>
      )}

      {plan.source === 'sample' && (
        <div className="flex items-start gap-2.5 rounded-[14px] bg-[color-mix(in_srgb,var(--ui-orange)_10%,transparent)] px-4 py-3 text-[13px] leading-relaxed text-label">
          <Info size={16} className="mt-0.5 shrink-0 text-caution" aria-hidden="true" />
          <span>
            <strong className="font-semibold">Örnek plan.</strong> Mekan adları temsilidir. Gerçek mekanlarla kişisel rota için
            .env dosyasına <code className="rounded bg-control px-1">GEMINI_API_KEY</code> eklenmelidir.
          </span>
        </div>
      )}

      {plan.route_options.length > 1 && (
        <div role="radiogroup" aria-label="Rota seçenekleri" className="grid gap-2 sm:grid-cols-3">
          {plan.route_options.map((o) => {
            const active = o.option_id === option.option_id;
            return (
              <button
                key={o.option_id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectRoute(o.option_id)}
                className={cx(
                  'press rounded-[14px] border p-3.5 text-left',
                  active ? 'border-tint bg-[color-mix(in_srgb,var(--ui-tint)_8%,transparent)]' : 'border-separator bg-surface hover:bg-control'
                )}
              >
                <span className="block text-[12px] text-label-2">Rota {o.option_id}</span>
                <span className="mt-0.5 block truncate text-[15px] font-medium text-label">{o.option_name}</span>
                <span className="mt-0.5 block text-[12px] text-label-3">{o.itinerary.length} durak</span>
              </button>
            );
          })}
        </div>
      )}

      <Card>
        <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3">
          <div className="min-w-0">
            <h2 className="headline text-label">{option.option_name}</h2>
            {(option.summary_text || plan.summary_text) && (
              <p className="mt-0.5 max-w-[60ch] text-[14px] leading-snug text-label-2">{option.summary_text || plan.summary_text}</p>
            )}
          </div>
          {preferences?.is_student && <Badge tone="tint" icon={GraduationCap}>Öğrenci</Badge>}
        </div>

        <ol>
          {option.itinerary.map((s, i) => {
            const active = s.step === activeStep;
            return (
              <li key={`${s.step}-${s.name}`} ref={active ? activeRef : null} className="border-t border-separator">
                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={active}
                  onClick={() => onSelectStep(s.step)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelectStep(s.step))}
                  className={cx('flex cursor-pointer gap-3.5 px-5 py-4 outline-none transition-colors', active ? 'bg-[color-mix(in_srgb,var(--ui-tint)_6%,transparent)]' : 'hover:bg-[color-mix(in_srgb,var(--ui-control)_50%,transparent)]')}
                >
                  <span
                    className={cx(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold tnum',
                      active ? 'bg-tint text-on-tint' : 'bg-control text-label-2'
                    )}
                  >
                    {s.step}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[15px] font-medium text-label">{s.name}</p>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                          <Meta icon={Clock}>{s.best_time}</Meta>
                          <Meta icon={TicketCheck}>{s.cost}</Meta>
                          {s.category && (
                            <span className="inline-flex items-center gap-1.5 text-[13px] text-label-2">
                              <IconTile icon={categoryStyle(s.category).icon} color={categoryStyle(s.category).color} size={18} />
                              {s.category}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeStop(s);
                        }}
                        className="press -mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-label-3 hover:bg-control hover:text-negative"
                        aria-label={`${s.name} durağını kaldır`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {active && (
                      <div className="mt-3 space-y-3">
                        {s.description && <p className="max-w-[65ch] text-[14px] leading-relaxed text-label">{s.description}</p>}
                        <div className="flex flex-wrap gap-x-4 gap-y-1">
                          <Meta icon={Clock}>{s.duration && `${s.duration} ayırın`}</Meta>
                          <Meta icon={TramFront}>{(s.transit_lines || []).join(', ')}</Meta>
                        </div>
                        {s.alternative_restaurants?.length > 0 && (
                          <div>
                            <p className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-label">
                              <Utensils size={14} aria-hidden="true" /> Yakında yemek
                            </p>
                            <ul className="flex flex-wrap gap-1.5">
                              {s.alternative_restaurants.map((r) => (
                                <li key={r} className="rounded-full bg-control px-2.5 py-1 text-[13px] text-label">{r}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                {s.transportation_to_next && i < option.itinerary.length - 1 && (
                  <p className="flex items-center gap-2 pb-3 pl-[3.6rem] pr-5 text-[12px] text-label-3">
                    <ArrowDown size={13} aria-hidden="true" />
                    {s.transportation_to_next}
                  </p>
                )}
              </li>
            );
          })}
        </ol>

        <div className="flex flex-wrap gap-2 border-t border-separator px-5 py-4">
          <Button variant="secondary" size="sm" icon={Plus} onClick={() => setAdding(true)}>Durak ekle</Button>
          <Button variant="secondary" size="sm" icon={copied ? Check : Copy} onClick={copy}>{copied ? 'Kopyalandı' : 'Metni kopyala'}</Button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(text)}`}
            target="_blank"
            rel="noreferrer"
            className="press inline-flex h-8 items-center gap-1.5 rounded-full bg-control px-3 text-[13px] font-medium text-tint hover:bg-control-strong"
          >
            <Share2 size={15} aria-hidden="true" /> WhatsApp’ta paylaş
          </a>
        </div>
      </Card>

      {undo && (
        <div role="status" className="card fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-4 px-4 py-2.5 text-[14px] text-label shadow-lg">
          <span className="max-w-[16rem] truncate">“{undo.name}” kaldırıldı</span>
          <button
            type="button"
            className="font-semibold text-tint"
            onClick={() => {
              onUpdateItinerary(undo.itinerary);
              setUndo(null);
            }}
          >
            Geri al
          </button>
        </div>
      )}

      {adding && <AddStopSheet onClose={() => setAdding(false)} onAdd={addStop} />}
    </div>
  );
};
