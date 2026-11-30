import { useMemo } from 'react';
import { GoogleMap, MarkerF, PolylineF } from '@react-google-maps/api';
import { cx } from '../../../ui/ui';

const HAS_MAPS_KEY = Boolean(import.meta.env.VITE_MAPS_API_KEY);
const W = 640;
const H = 360;
const PAD = 48;

const located = (stops) => stops.filter((s) => s.latitude != null && s.longitude != null);

/**
 * Şematik rota: durakları gerçek koordinatlarına göre (enlem düzeltmeli) ölçekler.
 * Harita altlığı yoktur; göreli konum ve sırayı gösterir.
 */
const SchematicRoute = ({ stops, activeStep, onSelectStep }) => {
  const points = useMemo(() => {
    if (!stops.length) return [];
    const meanLat = stops.reduce((s, p) => s + p.latitude, 0) / stops.length;
    const k = Math.cos((meanLat * Math.PI) / 180);
    const xs = stops.map((p) => p.longitude * k);
    const ys = stops.map((p) => -p.latitude);
    const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const spanX = maxX - minX || 1e-6;
    const spanY = maxY - minY || 1e-6;
    const scale = Math.min((W - 2 * PAD) / spanX, (H - 2 * PAD) / spanY);
    const offX = (W - spanX * scale) / 2;
    const offY = (H - spanY * scale) / 2;
    return stops.map((p, i) => ({
      ...p,
      x: stops.length === 1 ? W / 2 : offX + (xs[i] - minX) * scale,
      y: stops.length === 1 ? H / 2 : offY + (ys[i] - minY) * scale,
    }));
  }, [stops]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="group" aria-label="Rota şeması">
      <defs>
        <pattern id="route-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="var(--ui-separator)" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#route-dots)" />
      {points.length > 1 && (
        <polyline
          points={points.map((p) => `${p.x},${p.y}`).join(' ')}
          fill="none"
          stroke="var(--ui-tint)"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
      {points.map((p) => {
        const active = p.step === activeStep;
        return (
          <g
            key={p.step}
            role="button"
            tabIndex={0}
            aria-label={`${p.step}. durak: ${p.name}`}
            aria-pressed={active}
            onClick={() => onSelectStep(p.step)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelectStep(p.step)}
            className="cursor-pointer outline-none"
          >
            <circle cx={p.x} cy={p.y} r="22" fill="transparent" />
            <circle
              cx={p.x}
              cy={p.y}
              r={active ? 15 : 12}
              fill={active ? 'var(--ui-tint)' : 'var(--ui-surface)'}
              stroke="var(--ui-tint)"
              strokeWidth="2"
              style={{ transition: 'r 160ms var(--ease-out)' }}
            />
            <text
              x={p.x}
              y={p.y}
              dy="0.35em"
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill={active ? 'var(--ui-on-tint)' : 'var(--ui-tint)'}
              style={{ pointerEvents: 'none' }}
            >
              {p.step}
            </text>
            {active && (
              <text
                x={p.x}
                y={p.y - 24}
                textAnchor="middle"
                fontSize="13"
                fontWeight="600"
                fill="var(--ui-label)"
                stroke="var(--ui-surface)"
                strokeWidth="4"
                paintOrder="stroke"
                style={{ pointerEvents: 'none' }}
              >
                {p.name}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const RouteMap = ({ stops, activeStep, onSelectStep, isLoaded, className }) => {
  const withCoords = located(stops);
  const missing = stops.length - withCoords.length;
  const useGoogle = HAS_MAPS_KEY && isLoaded && window.google?.maps;

  const center = withCoords.length
    ? {
        lat: withCoords.reduce((s, p) => s + p.latitude, 0) / withCoords.length,
        lng: withCoords.reduce((s, p) => s + p.longitude, 0) / withCoords.length,
      }
    : { lat: 39.0, lng: 35.0 };

  return (
    <div className={cx('overflow-hidden rounded-[14px] bg-surface-2', className)}>
      <div className="aspect-[16/9] w-full">
        {!withCoords.length ? (
          <div className="flex h-full items-center justify-center p-6 text-center text-[14px] text-label-2">
            Bu rotadaki durakların konumu bilinmiyor.
          </div>
        ) : useGoogle ? (
          <GoogleMap
            mapContainerStyle={{ width: '100%', height: '100%' }}
            center={center}
            zoom={13}
            options={{ disableDefaultUI: true, zoomControl: true, clickableIcons: false }}
            onLoad={(map) => {
              if (withCoords.length > 1) {
                const b = new window.google.maps.LatLngBounds();
                withCoords.forEach((p) => b.extend({ lat: p.latitude, lng: p.longitude }));
                map.fitBounds(b, 48);
              }
            }}
          >
            <PolylineF
              path={withCoords.map((p) => ({ lat: p.latitude, lng: p.longitude }))}
              options={{ strokeColor: '#0a84ff', strokeOpacity: 0.7, strokeWeight: 3 }}
            />
            {withCoords.map((p) => (
              <MarkerF
                key={p.step}
                position={{ lat: p.latitude, lng: p.longitude }}
                label={{ text: String(p.step), color: '#ffffff', fontWeight: '600' }}
                title={p.name}
                onClick={() => onSelectStep(p.step)}
              />
            ))}
          </GoogleMap>
        ) : (
          <SchematicRoute stops={withCoords} activeStep={activeStep} onSelectStep={onSelectStep} />
        )}
      </div>
      {(!useGoogle || missing > 0) && withCoords.length > 0 && (
        <p className="border-t border-separator px-3.5 py-2 text-[12px] text-label-3">
          {!useGoogle && 'Şematik görünüm: duraklar gerçek konumlarına göre ölçeklendi. Harita için Google Maps anahtarı gerekir.'}
          {missing > 0 && ` ${missing} durağın konumu bilinmediği için gösterilmiyor.`}
        </p>
      )}
    </div>
  );
};
