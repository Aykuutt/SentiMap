import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { cx } from './ui';

/*
 * OpenStreetMap haritası (Leaflet). Anahtar ve ücret gerektirmez.
 * OSM karo sunucusu kullanım kuralları: atıf zorunlu, yoğun/toplu indirme yasak
 * (https://operations.osmfoundation.org/policies/tiles/). Üretimde yoğun trafik için
 * kendi karo sağlayıcınızı kullanın.
 */
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıcıları';

const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const pinIcon = (label, active, tone) =>
  L.divIcon({
    className: 'map-pin-wrap',
    html: `<span class="map-pin${active ? ' is-active' : ''}${tone ? ` tone-${tone}` : ''}">${escapeHtml(label)}</span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

// İşaretler değiştiğinde haritayı hepsini görecek şekilde ortalar
const FitBounds = ({ points, maxZoom }) => {
  const map = useMap();
  const key = points.map((p) => `${p[0].toFixed(5)},${p[1].toFixed(5)}`).join('|');
  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) map.setView(points[0], maxZoom, { animate: false });
    else map.fitBounds(points, { padding: [40, 40], maxZoom, animate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map, maxZoom]);
  return null;
};

const MoveListener = ({ onMoveEnd }) => {
  const map = useMapEvents({
    moveend: () => {
      const c = map.getCenter();
      onMoveEnd({ lat: c.lat, lng: c.lng });
    },
  });
  return null;
};

/**
 * markers: [{ id, lat, lng, label?, title?, active?, tone? }]
 * path: true ise işaretler sırayla çizgiyle bağlanır (rota)
 */
export const MapView = ({
  markers = [],
  path = false,
  onMarkerClick,
  onMoveEnd,
  center = [41.0082, 28.9784],
  zoom = 13,
  fit = true,
  maxZoom = 15,
  className,
}) => {
  const points = useMemo(
    () => markers.filter((m) => m.lat != null && m.lng != null).map((m) => [m.lat, m.lng]),
    [markers]
  );

  return (
    <div className={cx('map-frame relative isolate overflow-hidden', className)}>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} className="h-full w-full" attributionControl>
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} maxZoom={19} />
        {fit && <FitBounds points={points} maxZoom={maxZoom} />}
        {onMoveEnd && <MoveListener onMoveEnd={onMoveEnd} />}
        {path && points.length > 1 && (
          <Polyline positions={points} pathOptions={{ className: 'route-line', weight: 3, opacity: 0.75, lineJoin: 'round' }} />
        )}
        {markers
          .filter((m) => m.lat != null && m.lng != null)
          .map((m) => (
            <Marker
              key={m.id}
              position={[m.lat, m.lng]}
              icon={pinIcon(m.label, m.active, m.tone)}
              zIndexOffset={m.active ? 1000 : 0}
              keyboard
              title={m.title}
              eventHandlers={onMarkerClick ? { click: () => onMarkerClick(m.id) } : undefined}
            >
              {m.title && (
                <Tooltip direction="top" offset={[0, -14]} permanent={Boolean(m.active)}>
                  {m.title}
                </Tooltip>
              )}
            </Marker>
          ))}
      </MapContainer>
    </div>
  );
};
