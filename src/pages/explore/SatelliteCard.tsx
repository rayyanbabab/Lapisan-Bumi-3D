import { satellites, satelliteById, vanAllenInfo } from '@/content/satellites';
import { ui } from '@/content/ui';
import { useEarth } from '@/store/earth';
import { SourceList } from '@/ui/SourceList';

const S = ui.explore.satellites;

export function SatelliteCard({ compact }: { compact?: boolean }) {
  const selectedId = useEarth((st) => st.selectedSatelliteId);
  const selectSatellite = useEarth((st) => st.selectSatellite);

  const sat = selectedId ? satelliteById.get(selectedId) : null;
  if (!sat) return null;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-line px-4 py-3">
        <div>
          <span className="inline-block rounded bg-accent/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
            {sat.orbitType} · {sat.altitudeKm.toLocaleString('id-ID')} km
          </span>
          <h2 className="mt-1 text-base font-extrabold leading-tight">{sat.name}</h2>
          <p className="mt-0.5 text-xs text-muted">{sat.purpose}</p>
        </div>
        <button
          className="btn btn-sm !w-7 !p-0"
          onClick={() => selectSatellite(null)}
          aria-label={ui.common.close}
        >
          ✕
        </button>
      </div>

      {/* Quick switch among the 3 orbital regimes */}
      <div className="flex gap-1 border-b border-line bg-panel2/50 px-4 py-2">
        {satellites.map((item) => (
          <button
            key={item.id}
            className="btn btn-sm flex-1 text-xs"
            aria-pressed={item.id === sat.id}
            onClick={() => selectSatellite(item.id)}
          >
            {item.orbitType}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className={`scroll-thin min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-3 ${compact ? 'pb-6' : ''}`}>
        <p className="text-sm leading-relaxed">{sat.summary}</p>

        <dl className="divide-y divide-line rounded-lg border border-line bg-panel2/60 px-3 text-xs">
          <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
            <dt className="text-muted">{S.altitude}</dt>
            <dd className="font-semibold tabular-nums text-ink">{sat.altitudeKm.toLocaleString('id-ID')} km</dd>
          </div>
          <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
            <dt className="text-muted">{S.inclination}</dt>
            <dd className="font-semibold tabular-nums text-ink">{sat.inclinationDeg.toLocaleString('id-ID')}°</dd>
          </div>
          <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
            <dt className="text-muted">{S.period}</dt>
            <dd className="font-semibold tabular-nums text-ink">{sat.periodMinutes.toLocaleString('id-ID')} menit</dd>
          </div>
          <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
            <dt className="text-muted">{S.velocity}</dt>
            <dd className="font-semibold tabular-nums text-ink">{sat.velocityKmS.toLocaleString('id-ID')} km/dtk</dd>
          </div>
        </dl>

        <div className="space-y-1.5 rounded-lg border border-line bg-panel2 p-3 text-xs">
          <h3 className="label text-accent">{S.vanAllenTitle}</h3>
          <p className="leading-relaxed text-muted">{vanAllenInfo.description}</p>
          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
            <div className="rounded border border-orange-400/30 bg-orange-500/10 p-1.5">
              <div className="font-bold text-orange-700 dark:text-orange-300">{S.vanAllenInner}</div>
              <div className="tabular-nums text-muted">{vanAllenInfo.innerRangeKm}</div>
            </div>
            <div className="rounded border border-cyan-400/30 bg-cyan-500/10 p-1.5">
              <div className="font-bold text-cyan-800 dark:text-cyan-300">{S.vanAllenOuter}</div>
              <div className="tabular-nums text-muted">{vanAllenInfo.outerRangeKm}</div>
            </div>
          </div>
        </div>

        <p className="text-[11px] leading-snug text-muted">{S.scaleNotice}</p>

        <div>
          <h3 className="label mb-1.5">{ui.common.sources}</h3>
          <SourceList sources={sat.sources} verified={sat.verified} />
        </div>
      </div>
    </div>
  );
}
