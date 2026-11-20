import { useEarth } from '@/store/earth';

export function EarthquakeCard() {
  const eq = useEarth((s) => s.selectedEarthquake);
  const setSelected = useEarth((s) => s.setSelectedEarthquake);
  const isLive = useEarth((s) => s.earthquakesLive);

  if (!eq) return null;

  const dateStr = new Date(eq.time).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  });

  return (
    <div
      role="region"
      aria-label="Detail Gempa Bumi"
      className="card absolute bottom-24 left-1/2 -translate-x-1/2 z-30 w-[min(94vw,28rem)] p-4 shadow-2xl border border-line bg-panel space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`rounded px-2 py-0.5 text-xs font-black text-black ${
              eq.mag >= 7 ? 'bg-red-500 text-white' : eq.mag >= 5 ? 'bg-amber-400' : 'bg-emerald-400'
            }`}
          >
            M {eq.mag}
          </span>
          <div>
            <h3 className="font-bold text-sm text-ink leading-tight">{eq.place}</h3>
            <p className="text-[11px] text-muted">{dateStr}</p>
          </div>
        </div>
        <button
          className="btn btn-sm !w-7 !p-0"
          onClick={() => setSelected(null)}
          aria-label="Tutup detail gempa"
        >
          ✕
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded border border-line bg-panel-2 p-2">
          <span className="text-[10px] text-muted block">Kedalaman Hiposentrum</span>
          <span className="font-bold text-ink text-sm">{eq.depthKm} km</span>
          <span className="text-[10px] text-muted block capitalize">
            Tipe: {eq.type === 'shallow' ? 'Dangkal (<70 km)' : eq.type === 'intermediate' ? 'Menengah (70-300 km)' : 'Dalam (>300 km)'}
          </span>
        </div>
        <div className="rounded border border-line bg-panel-2 p-2">
          <span className="text-[10px] text-muted block">Koordinat Episentrasi</span>
          <span className="font-mono text-ink text-xs font-semibold">
            {eq.lat.toFixed(2)}°, {eq.lon.toFixed(2)}°
          </span>
          <span className="text-[10px] text-muted block">
            {isLive ? 'Data Live USGS' : 'Data Benchmark Sejarah'}
          </span>
        </div>
      </div>

      <p className="text-xs text-muted leading-relaxed border-t border-line pt-2">
        {eq.geologicalNote}
      </p>

      {eq.sourceUrl && (
        <div className="text-[11px] text-right">
          <a
            href={eq.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline font-medium"
          >
            Buka Laporan USGS ↗
          </a>
        </div>
      )}
    </div>
  );
}
