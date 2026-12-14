import { MapView } from '../../../ui/MapView';
import {  } from '../../../ui/ui';
import { cx } from '../../../ui/cx';

/** Gezi rotası: duraklar numaralı işaretlerle ve sırayla bağlanan çizgiyle OpenStreetMap üzerinde. */
export const RouteMap = ({ stops, activeStep, onSelectStep, className }) => {
  const located = stops.filter((s) => s.latitude != null && s.longitude != null);
  const missing = stops.length - located.length;
  const active = located.find((s) => s.step === activeStep);

  return (
    <div className={cx('overflow-hidden rounded-[14px] bg-surface-2', className)}>
      {located.length ? (
        <MapView
          className="aspect-[4/3] w-full"
          path
          maxZoom={15}
          markers={located.map((s) => ({
            id: s.step,
            lat: s.latitude,
            lng: s.longitude,
            label: s.step,
            title: s.step === activeStep ? s.name : undefined,
            active: s.step === activeStep,
          }))}
          onMarkerClick={onSelectStep}
        />
      ) : (
        <div className="flex aspect-[4/3] items-center justify-center p-6 text-center text-[14px] text-label-2">
          Bu rotadaki durakların konumu bilinmiyor.
        </div>
      )}
      {(missing > 0 || active) && (
        <p className="border-t border-separator px-3.5 py-2 text-[12px] text-label-3">
          {active && <span className="font-medium text-label-2">{active.step}. {active.name}</span>}
          {missing > 0 && `${active ? ' · ' : ''}${missing} durağın konumu bilinmediği için haritada yok.`}
        </p>
      )}
    </div>
  );
};
