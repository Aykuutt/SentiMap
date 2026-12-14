import { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, KeyRound, MapPin, MessageSquareText, Search, Store } from 'lucide-react';
import { api } from '../../services/api';
import { Badge, Button, Card, CardHeader, EmptyState, SegmentedControl, Skeleton, Stars } from '../../ui/ui';
import { cx } from '../../ui/cx';
import { SentimentSplitBar } from '../../ui/charts';
import { POLARITY } from '../../ui/polarity';
import { MapView } from '../../ui/MapView';
import { sentimentVerdict } from '../business/sectionMeta';

const DEFAULT_CENTER = { lat: 41.0252, lng: 28.9754 }; // Karaköy
const CATEGORIES = [
  { value: 'all', label: 'Tümü' },
  { value: 'cafe', label: 'Kafe' },
  { value: 'restaurant', label: 'Restoran' },
  { value: 'burger', label: 'Burger' },
  { value: 'pizza', label: 'Pizza' },
];
const rf = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// Kaydedilen mekanlar yalnızca düz veri olarak saklanır
const toSaved = (p) => ({ id: p.id, name: p.name, address: p.address, rating: p.rating, category: p.category });

// İki nokta arası yaklaşık mesafe (metre)
const distance = (a, b) => {
  const k = Math.PI / 180;
  const x = (b.lng - a.lng) * k * Math.cos(((a.lat + b.lat) / 2) * k);
  const y = (b.lat - a.lat) * k;
  return Math.sqrt(x * x + y * y) * 6371000;
};

const PlaceDetail = ({ place, details, analysis, loading, error, saved, onToggleSave }) => {
  const verdict = analysis ? sentimentVerdict(analysis.overall_sentiment_label) : null;
  const liked = (analysis?.keywords || []).filter((k) => k.type === 'positive').slice(0, 5);
  const disliked = (analysis?.keywords || []).filter((k) => k.type === 'negative').slice(0, 5);
  const photo = details?.photo;

  return (
    <Card className="rise overflow-hidden">
      {photo ? (
        <figure className="relative aspect-[16/9] bg-surface-2">
          <img src={api.placePhotoUrl(photo.name, 900)} alt={`${place.name} fotoğrafı`} className="h-full w-full object-cover" loading="lazy" />
          {photo.attributions?.length > 0 && (
            <figcaption className="absolute bottom-1.5 right-2 rounded bg-black/45 px-1.5 py-0.5 text-[10px] text-white">
              Fotoğraf: {photo.attributions.join(', ')}
            </figcaption>
          )}
        </figure>
      ) : loading ? (
        <Skeleton className="aspect-[16/9] w-full rounded-none" />
      ) : null}

      <div className="flex items-start justify-between gap-3 px-5 pt-5">
        <div className="min-w-0">
          <h2 className="title-2 text-label">{place.name}</h2>
          <p className="mt-1 flex items-center gap-1 text-[14px] text-label-2">
            <MapPin size={14} aria-hidden="true" className="shrink-0" />
            <span className="truncate">{place.address}</span>
          </p>
          {place.rating != null && (
            <p className="mt-1.5 flex items-center gap-2 text-[14px] text-label">
              <Stars value={place.rating} />
              {rf.format(place.rating)}
              {place.total_ratings ? <span className="text-label-3">({place.total_ratings} değerlendirme)</span> : null}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onToggleSave}
          aria-pressed={saved}
          aria-label={saved ? 'Kaydedilenlerden çıkarın' : 'Kaydedin'}
          className={cx('press flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-control', saved ? 'text-negative' : 'text-label-2 hover:text-label')}
        >
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="space-y-4 px-5 py-5">
        {loading && (
          <div className="space-y-3">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-7 w-full" />
          </div>
        )}
        {!loading && error && <p className="text-[14px] text-negative">{error}</p>}
        {!loading && !error && !analysis && <p className="text-[14px] text-label-2">Bu mekân için Google yorumu bulunamadı.</p>}
        {!loading && analysis && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-label-2">Son yorumlar</span>
              <Badge tone={verdict.tone} icon={verdict.icon}>{verdict.text}</Badge>
              <span className="text-[13px] text-label-3">{analysis.distribution.total} yorum incelendi</span>
            </div>
            <SentimentSplitBar distribution={analysis.distribution} />
            {(liked.length > 0 || disliked.length > 0) && (
              <div className="grid gap-4 border-t border-separator pt-4 sm:grid-cols-2">
                {[
                  ['Beğenilenler', liked, POLARITY.positive.color],
                  ['Şikâyet edilenler', disliked, POLARITY.negative.color],
                ].map(([title, words, color]) => (
                  <div key={title}>
                    <p className="mb-2 flex items-center gap-1.5 text-[13px] font-medium text-label">
                      <span className="h-2 w-2 rounded-full" style={{ background: color }} aria-hidden="true" />
                      {title}
                    </p>
                    {words.length ? (
                      <ul className="flex flex-wrap gap-1.5">
                        {words.map((w) => (
                          <li key={w.word} className="rounded-full bg-control px-2.5 py-1 text-[13px] text-label">{w.word}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[13px] text-label-3">Belirgin ifade yok.</p>
                    )}
                  </div>
                ))}
              </div>
            )}
            <ul className="border-t border-separator">
              {analysis.analyzed_reviews.slice(0, 5).map((r, i) => (
                <li key={i} className="border-b border-separator py-3 last:border-0">
                  <div className="flex items-center gap-2 text-[13px]">
                    <span className="font-medium text-label">{r.author}</span>
                    {r.rating != null && <Stars value={r.rating} size={11} />}
                    <span className="text-label-3">{r.time}</span>
                  </div>
                  <p className="mt-1 line-clamp-3 text-[14px] leading-relaxed text-label-2">{r.comment}</p>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-label-3">Yorumlar Google’dan alınmıştır; Google bir mekân için en fazla 5 yorum paylaşır.</p>
          </>
        )}
      </div>
    </Card>
  );
};

export const PlaceExplorer = ({ caps }) => {
  const [savedPlaces, setSavedPlaces] = useState(() => api.getSavedBusinesses().map(toSaved));
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [places, setPlaces] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');
  const [searchCenter, setSearchCenter] = useState(DEFAULT_CENTER);
  const [mapCenter, setMapCenter] = useState(null);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState({ loading: false });
  const ignoreMovesUntil = useRef(0);

  const isSaved = (id) => savedPlaces.some((p) => p.id === id);
  const toggleSave = async (place) => {
    await api.toggleSaveBusiness(toSaved(place));
    setSavedPlaces(api.getSavedBusinesses().map(toSaved));
  };

  const showResults = (list) => {
    ignoreMovesUntil.current = Date.now() + 1200; // haritanın sonuçlara odaklanması "kullanıcı kaydırdı" sayılmaz
    setPlaces(list);
    setMapCenter(null);
    setStatus('ready');
  };

  const runNearby = useCallback(async (center, cat) => {
    setStatus('loading');
    setError('');
    setSearchCenter(center);
    try {
      showResults(await api.nearbyPlaces({ ...center, category: cat }));
    } catch (err) {
      setError(api.errorMessage(err, 'Mekânlar yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.'));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (!caps?.places) return;
    (async () => {
      await runNearby(DEFAULT_CENTER, 'all');
    })();
  }, [caps?.places, runNearby]);

  const runTextSearch = async (e) => {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setStatus('loading');
    setError('');
    try {
      const label = CATEGORIES.find((c) => c.value === category);
      const kind = category === 'all' ? 'restoran ve kafe' : label.label.toLocaleLowerCase('tr-TR');
      showResults(await api.searchPlaces(`${kind} ${query.trim()}`));
    } catch (err) {
      setError(api.errorMessage(err, 'Arama yapılamadı. Bağlantınızı kontrol edip tekrar deneyin.'));
      setStatus('error');
    }
  };

  const changeCategory = (value) => {
    setCategory(value);
    runNearby(mapCenter || searchCenter, value);
  };

  const selectPlace = async (place) => {
    setSelected(place);
    setDetail({ loading: true });
    try {
      const details = await api.placeDetails(place.id);
      const analysis = details.reviews?.length
        ? await api.analyzeGoogleReviews(details.reviews, place.name, place.category)
        : null;
      setDetail({ loading: false, details, analysis });
    } catch (err) {
      setDetail({ loading: false, error: api.errorMessage(err, 'Mekân ayrıntıları alınamadı. Biraz sonra tekrar deneyin.') });
    }
  };

  const onMoveEnd = (center) => {
    if (Date.now() < ignoreMovesUntil.current) return;
    setMapCenter(center);
  };
  const movedFar = mapCenter && distance(mapCenter, searchCenter) > 400;

  if (!caps?.places) {
    return (
      <div className="space-y-4">
        <Card>
          <EmptyState icon={KeyRound} color="red" title="Mekân keşfi şu an kullanılamıyor">
            Bu sırada Gezi planlama bölümünü kullanabilirsiniz.
          </EmptyState>
        </Card>
        <SavedList places={savedPlaces} onRemove={toggleSave} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <form onSubmit={runTextSearch} className="relative flex-1">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-label-3" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Semt, şehir veya mekân arayın"
            aria-label="Semt, şehir veya mekân arayın"
            className="h-11 w-full rounded-xl border border-separator bg-surface pl-10 pr-3.5 text-[15px] text-label placeholder:text-label-3 focus:border-tint focus:outline-none"
          />
        </form>
        <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <SegmentedControl size="sm" label="Kategori" value={category} onChange={changeCategory} options={CATEGORIES} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-4">
          <Card className="relative p-2">
            <MapView
              className="aspect-[4/3] rounded-[12px]"
              center={[DEFAULT_CENTER.lat, DEFAULT_CENTER.lng]}
              zoom={15}
              maxZoom={16}
              onMoveEnd={onMoveEnd}
              onMarkerClick={(id) => {
                const p = places.find((x) => x.id === id);
                if (p) selectPlace(p);
              }}
              markers={places.map((p) => ({
                id: p.id,
                lat: p.lat,
                lng: p.lng,
                tone: 'dot',
                active: selected?.id === p.id,
                title: selected?.id === p.id ? p.name : undefined,
              }))}
            />
            {movedFar && status !== 'loading' && (
              <div className="absolute left-1/2 top-5 z-[500] -translate-x-1/2">
                <Button variant="primary" size="sm" icon={Search} onClick={() => runNearby(mapCenter, category)} className="shadow-lg">
                  Bu bölgede arayın
                </Button>
              </div>
            )}
          </Card>

          <Card>
            <CardHeader icon={Store} color="red" title="Mekânlar" subtitle="Haritayı kaydırıp “Bu bölgede arayın”a dokunun" />
            {status === 'loading' ? (
              <div className="space-y-3 px-5 pb-5">
                {[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : status === 'error' ? (
              <p className="px-5 pb-5 text-[14px] text-negative">{error}</p>
            ) : places.length ? (
              <ul className="max-h-[22rem] overflow-y-auto">
                {places.map((p) => (
                  <li key={p.id} className="border-t border-separator">
                    <button
                      type="button"
                      onClick={() => selectPlace(p)}
                      aria-current={selected?.id === p.id}
                      className={cx('flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-control', selected?.id === p.id && 'bg-control')}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-medium text-label">{p.name}</span>
                        <span className="block truncate text-[13px] text-label-2">{p.category} · {p.address}</span>
                      </span>
                      {p.rating != null && <span className="shrink-0 text-[14px] text-label tnum">★ {rf.format(p.rating)}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 pb-5 text-[14px] text-label-2">Bu bölgede mekân bulunamadı.</p>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          {selected ? (
            <PlaceDetail
              key={selected.id}
              place={selected}
              details={detail.details}
              analysis={detail.analysis}
              loading={detail.loading}
              error={detail.error}
              saved={isSaved(selected.id)}
              onToggleSave={() => toggleSave(selected)}
            />
          ) : (
            <Card>
              <EmptyState icon={MessageSquareText} color="red" title="Bir mekân seçin">
                Haritadan ya da listeden seçtiğiniz mekânın fotoğrafı ve müşteri yorumlarının özeti burada görünür.
              </EmptyState>
            </Card>
          )}
          <SavedList places={savedPlaces} onRemove={toggleSave} />
        </div>
      </div>
    </div>
  );
};

const SavedList = ({ places, onRemove }) =>
  places.length > 0 && (
    <Card>
      <CardHeader icon={Heart} color="pink" title="Kaydedilenler" subtitle="Bu cihazda saklanır" />
      <ul>
        {places.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3 border-t border-separator px-5 py-3">
            <span className="min-w-0">
              <span className="block truncate text-[15px] text-label">{p.name}</span>
              <span className="block truncate text-[13px] text-label-2">{p.address}</span>
            </span>
            <Button variant="quiet" size="sm" onClick={() => onRemove(p)}>Kaldırın</Button>
          </li>
        ))}
      </ul>
    </Card>
  );
