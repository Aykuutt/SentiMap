import { useCallback, useEffect, useRef, useState } from 'react';
import { GoogleMap, MarkerF } from '@react-google-maps/api';
import { Heart, KeyRound, MapPin, MessageSquareText, Search } from 'lucide-react';
import { api } from '../../services/api';
import { Badge, Button, Card, CardHeader, EmptyState, SegmentedControl, Skeleton, Stars, cx } from '../../ui/ui';
import { POLARITY, SentimentSplitBar } from '../../ui/charts';
import { sentimentVerdict } from '../business/sections';

const HAS_MAPS_KEY = Boolean(import.meta.env.VITE_MAPS_API_KEY);
const DEFAULT_CENTER = { lat: 41.0252, lng: 28.9754 };
const CATEGORIES = [
  { value: 'all', label: 'Tümü', keyword: undefined },
  { value: 'cafe', label: 'Kafe', keyword: 'cafe' },
  { value: 'restaurant', label: 'Restoran', keyword: 'restaurant' },
  { value: 'burger', label: 'Burger', keyword: 'burger' },
  { value: 'pizza', label: 'Pizza', keyword: 'pizza' },
];
const rf = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// Kaydedilen mekanlar yalnızca düz veri olarak saklanır (Google nesneleri değil)
const toSaved = (p) => ({ id: p.id, name: p.name, address: p.address, rating: p.rating, category: p.category });

const PlaceDetail = ({ place, analysis, analyzing, saved, onToggleSave }) => {
  const verdict = analysis ? sentimentVerdict(analysis.overall_sentiment_label) : null;
  const liked = (analysis?.keywords || []).filter((k) => k.type === 'positive').slice(0, 5);
  const disliked = (analysis?.keywords || []).filter((k) => k.type === 'negative').slice(0, 5);

  return (
    <Card>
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
              {place.totalRatings ? <span className="text-label-3">({place.totalRatings})</span> : null}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onToggleSave}
          aria-pressed={saved}
          aria-label={saved ? 'Kaydedilenlerden çıkar' : 'Kaydet'}
          className={cx('press flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-control', saved ? 'text-negative' : 'text-label-2 hover:text-label')}
        >
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="space-y-4 px-5 py-5">
        {analyzing && (
          <div className="space-y-3">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-7 w-full" />
          </div>
        )}
        {!analyzing && !analysis && (
          <p className="text-[14px] text-label-2">Bu mekan için Google yorumu bulunamadı.</p>
        )}
        {!analyzing && analysis && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-label-2">Müşteri yorumları</span>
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
            {analysis.analyzed_reviews?.length > 0 && (
              <ul className="border-t border-separator">
                {analysis.analyzed_reviews.slice(0, 4).map((r, i) => (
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
            )}
          </>
        )}
      </div>
    </Card>
  );
};

export const PlaceExplorer = ({ isLoaded }) => {
  const [savedPlaces, setSavedPlaces] = useState(() => api.getSavedBusinesses().map(toSaved));
  const [map, setMap] = useState(null);
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [places, setPlaces] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | denied
  const [selected, setSelected] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const serviceRef = useRef(null);

  const isSaved = (id) => savedPlaces.some((p) => p.id === id);
  const toggleSave = async (place) => {
    await api.toggleSaveBusiness(toSaved(place));
    setSavedPlaces(api.getSavedBusinesses().map(toSaved));
  };

  const search = useCallback((mapInstance, coords, cat) => {
    if (!window.google?.maps?.places || !mapInstance) return;
    const service = serviceRef.current || new window.google.maps.places.PlacesService(mapInstance);
    serviceRef.current = service;
    service.nearbySearch(
      { location: coords, radius: 1200, type: 'restaurant', keyword: CATEGORIES.find((c) => c.value === cat)?.keyword },
      (results, s) => {
        const ok = window.google.maps.places.PlacesServiceStatus;
        if (s === ok.OK && results) {
          setPlaces(
            results.map((p) => ({
              id: p.place_id,
              name: p.name,
              address: p.vicinity || '',
              lat: p.geometry.location.lat(),
              lng: p.geometry.location.lng(),
              rating: p.rating ?? null,
              totalRatings: p.user_ratings_total ?? null,
              category: p.types?.includes('cafe') ? 'Kafe' : 'Restoran',
            }))
          );
          setStatus('ready');
        } else {
          setPlaces([]);
          setStatus(s === ok.REQUEST_DENIED ? 'denied' : 'ready');
        }
      }
    );
  }, []);

  useEffect(() => {
    if (map) search(map, center, category);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, map]);

  const geocodeAndSearch = (e) => {
    e.preventDefault();
    if (!map || !query.trim() || !window.google?.maps) return;
    new window.google.maps.Geocoder().geocode({ address: `${query}, Türkiye` }, (results, s) => {
      if (s === 'OK' && results[0]) {
        const c = { lat: results[0].geometry.location.lat(), lng: results[0].geometry.location.lng() };
        setCenter(c);
        map.panTo(c);
        setStatus('loading');
        search(map, c, category);
      }
    });
  };

  const changeCategory = (value) => {
    setCategory(value);
    setStatus('loading');
  };

  const selectPlace = (place) => {
    setSelected(place);
    setAnalysis(null);
    const service = serviceRef.current;
    if (!service) return;
    setAnalyzing(true);
    service.getDetails({ placeId: place.id, fields: ['reviews'] }, async (details, s) => {
      const reviews = s === window.google.maps.places.PlacesServiceStatus.OK ? details?.reviews || [] : [];
      if (!reviews.length) {
        setAnalyzing(false);
        return;
      }
      try {
        const clean = reviews.map((r) => ({
          author_name: r.author_name,
          text: r.text || '',
          rating: r.rating ?? null,
          relative_time_description: r.relative_time_description,
        }));
        setAnalysis(await api.analyzeGoogleReviews(clean, place.name, place.category));
      } finally {
        setAnalyzing(false);
      }
    });
  };

  if (!HAS_MAPS_KEY || status === 'denied') {
    return (
      <div className="space-y-4">
        <Card>
          <EmptyState icon={KeyRound} title="Mekan keşfi için Google Maps gerekli">
            Yakındaki mekanları ve yorumlarını görmek için .env dosyasına Places API yetkisi olan bir
            <code className="mx-1 rounded bg-control px-1">VITE_MAPS_API_KEY</code>
            ekleyin. Bu sırada Gezi Planla bölümünü kullanabilirsiniz.
          </EmptyState>
        </Card>
        <SavedList places={savedPlaces} onRemove={toggleSave} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <form onSubmit={geocodeAndSearch} className="relative flex-1">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-label-3" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Semt veya şehir ara (Enter)"
            aria-label="Semt veya şehir ara"
            className="h-11 w-full rounded-xl border border-separator bg-surface pl-10 pr-3.5 text-[15px] text-label placeholder:text-label-3 focus:border-tint focus:outline-none"
          />
        </form>
        <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <SegmentedControl size="sm" label="Kategori" value={category} onChange={changeCategory} options={CATEGORIES} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-4">
          <Card className="overflow-hidden p-2">
            <div className="aspect-[4/3] overflow-hidden rounded-[12px] bg-surface-2">
              {isLoaded && (
                <GoogleMap
                  mapContainerStyle={{ width: '100%', height: '100%' }}
                  center={center}
                  zoom={15}
                  options={{ disableDefaultUI: true, zoomControl: true, clickableIcons: false }}
                  onLoad={setMap}
                  onDragEnd={() => {
                    if (!map) return;
                    const c = { lat: map.getCenter().lat(), lng: map.getCenter().lng() };
                    setCenter(c);
                    setStatus('loading');
                    search(map, c, category);
                  }}
                >
                  {places.map((p) => (
                    <MarkerF key={p.id} position={{ lat: p.lat, lng: p.lng }} title={p.name} onClick={() => selectPlace(p)} />
                  ))}
                </GoogleMap>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Yakındaki mekanlar" subtitle="Haritayı kaydırarak başka bölgeleri görün" />
            {status === 'loading' ? (
              <div className="space-y-3 px-5 pb-5">
                {[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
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
              <p className="px-5 pb-5 text-[14px] text-label-2">Bu bölgede mekan bulunamadı.</p>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          {selected ? (
            <PlaceDetail
              place={selected}
              analysis={analysis}
              analyzing={analyzing}
              saved={isSaved(selected.id)}
              onToggleSave={() => toggleSave(selected)}
            />
          ) : (
            <Card>
              <EmptyState icon={MessageSquareText} title="Bir mekan seçin">
                Haritadan ya da listeden seçtiğiniz mekanın müşteri yorumları burada özetlenir.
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
      <CardHeader title="Kaydedilenler" subtitle="Bu cihazda saklanır" />
      <ul>
        {places.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3 border-t border-separator px-5 py-3">
            <span className="min-w-0">
              <span className="block truncate text-[15px] text-label">{p.name}</span>
              <span className="block truncate text-[13px] text-label-2">{p.address}</span>
            </span>
            <Button variant="quiet" size="sm" onClick={() => onRemove(p)}>Kaldır</Button>
          </li>
        ))}
      </ul>
    </Card>
  );
