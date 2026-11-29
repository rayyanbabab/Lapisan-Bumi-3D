import { useMemo } from 'react';
import { EPICENTER_PRESETS, STATION_ANGLES, analyzeStation, syntheticSeismogram } from '@/lib/seismic/rays';
import { ui } from '@/content/ui';
import { useEarth } from '@/store/earth';
import { SliderField } from '@/ui/SliderField';

const S = ui.explore.seismic;

export function SeismicSimPanel({ compact }: { compact?: boolean }) {
  const sourceDeg = useEarth((st) => st.seismicSourceDeg);
  const stationDeg = useEarth((st) => st.seismicStationDeg);
  const playing = useEarth((st) => st.seismicPlaying);
  const setSourceDeg = useEarth((st) => st.setSeismicSourceDeg);
  const setStationDeg = useEarth((st) => st.setSeismicStationDeg);
  const setPlaying = useEarth((st) => st.setSeismicPlaying);
  const setSeismicMode = useEarth((st) => st.setSeismicMode);

  const info = useMemo(() => analyzeStation(stationDeg), [stationDeg]);
  const trace = useMemo(() => syntheticSeismogram(stationDeg, 1800, 180), [stationDeg]);

  // SVG polyline path (viewBox 320 x 96)
  const svgPath = useMemo(() => {
    const w = 320;
    const h = 96;
    const mid = h / 2;
    return trace
      .map((pt, i) => {
        const x = (pt.tSec / 1800) * w;
        const y = mid - pt.amplitude * (mid - 8);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [trace]);

  const pX = info.pArrivalSec !== null ? (info.pArrivalSec / 1800) * 320 : null;
  const sX = info.sArrivalSec !== null ? (info.sArrivalSec / 1800) * 320 : null;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-line px-4 py-3">
        <div>
          <h2 className="text-base font-extrabold leading-tight">{S.panelTitle}</h2>
          <p className="mt-0.5 text-xs text-muted">{S.panelSubtitle}</p>
        </div>
        <button
          className="btn btn-sm !w-7 !p-0"
          onClick={() => setSeismicMode(false)}
          aria-label={S.closeBtn}
        >
          ✕
        </button>
      </div>

      {/* Controls & Virtual Seismograph */}
      <div className={`scroll-thin min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 py-3 ${compact ? 'pb-6' : ''}`}>
        {/* Wave Legend + Play/Pause */}
        <div className="flex items-center justify-between gap-2 rounded-lg border border-line bg-panel2/60 p-2.5 text-[11px]">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span>{S.waveLegendP}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              <span>{S.waveLegendS}</span>
            </div>
          </div>
          <button
            className="btn btn-sm shrink-0"
            aria-pressed={playing}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? S.pauseBtn : S.playBtn}
          </button>
        </div>

        {/* Epicenter Presets */}
        <div className="space-y-1.5">
          <span className="label">{S.epicenterPreset}</span>
          <div className="grid grid-cols-2 gap-1">
            {EPICENTER_PRESETS.map((p) => (
              <button
                key={p.id}
                className="btn btn-sm justify-start px-2 text-left text-[11px]"
                aria-pressed={Math.round(sourceDeg) === p.angleDeg}
                onClick={() => setSourceDeg(p.angleDeg)}
                title={p.note}
              >
                {p.label}
              </button>
            ))}
          </div>
          <SliderField
            label={S.epicenterAngle}
            value={Math.round(sourceDeg)}
            min={0}
            max={360}
            step={5}
            unit="°"
            onChange={setSourceDeg}
          />
        </div>

        {/* Station Selector */}
        <div className="space-y-1.5">
          <span className="label">{S.stationPicker} (Δ = {stationDeg}°)</span>
          <div className="grid grid-cols-2 gap-1">
            {STATION_ANGLES.map((st) => (
              <button
                key={st.id}
                className="btn btn-sm justify-start px-2 text-left text-[11px]"
                aria-pressed={Math.round(stationDeg) === st.deltaDeg}
                onClick={() => setStationDeg(st.deltaDeg)}
              >
                {st.label}
              </button>
            ))}
          </div>
          <SliderField
            label="Jarak Sudut Stasiun (Δ)"
            value={Math.round(stationDeg)}
            min={10}
            max={180}
            step={5}
            unit="°"
            onChange={setStationDeg}
          />
        </div>

        {/* Virtual Seismograph Live Waveform */}
        <div className="space-y-2 rounded-lg border border-line bg-panel2 p-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="label text-accent">{S.seismogramTitle}</h3>
            <span className="text-[11px] font-bold tabular-nums text-ink">Δ = {info.deltaDeg}°</span>
          </div>

          <svg
            viewBox="0 0 320 96"
            className="h-24 w-full rounded border border-line bg-bg/90"
            role="img"
            aria-label={`${S.seismogramTitle} pada jarak ${info.deltaDeg} derajat`}
          >
            {/* Center baseline */}
            <line x1="0" y1="48" x2="320" y2="48" stroke="currentColor" strokeOpacity="0.18" strokeDasharray="3 3" />
            {pX !== null && (
              <g>
                <line x1={pX} y1="6" x2={pX} y2="90" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="3 2" />
                <text x={Math.min(285, pX + 3)} y="15" fill="#fbbf24" fontSize="9" fontWeight="700">
                  {info.hasPKIKP ? 'PKIKP' : 'P'}
                </text>
              </g>
            )}
            {sX !== null && (
              <g>
                <line x1={sX} y1="6" x2={sX} y2="90" stroke="#ef4444" strokeWidth="1.2" strokeDasharray="3 2" />
                <text x={Math.min(295, sX + 3)} y="88" fill="#ef4444" fontSize="9" fontWeight="700">
                  S
                </text>
              </g>
            )}
            <path d={svgPath} fill="none" stroke="#38bdf8" strokeWidth="1.35" strokeLinejoin="round" />
          </svg>

          <p
            className={`rounded px-2 py-1 text-xs font-semibold ${
              info.shadowStatus === 'direct'
                ? 'border border-sky-400/35 bg-sky-500/10 text-sky-800 dark:text-sky-300'
                : info.shadowStatus === 'both-shadow'
                  ? 'border border-amber-400/35 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                  : 'border border-rose-400/35 bg-rose-500/15 text-rose-800 dark:text-rose-300'
            }`}
          >
            {info.shadowLabel}
          </p>

          <dl className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded border border-line bg-panel p-2">
              <dt className="text-[11px] text-muted">{S.pArrival}</dt>
              <dd className="font-bold tabular-nums text-amber-700 dark:text-amber-300">
                {info.pArrivalSec !== null ? `${info.pArrivalSec} dtk (${info.pPhaseName})` : S.missingWave}
              </dd>
            </div>
            <div className="rounded border border-line bg-panel p-2">
              <dt className="text-[11px] text-muted">{S.sArrival}</dt>
              <dd className="font-bold tabular-nums text-red-700 dark:text-red-400">
                {info.sArrivalSec !== null ? `${info.sArrivalSec} dtk (S mantel)` : S.missingWave}
              </dd>
            </div>
          </dl>
        </div>

        <button className="btn btn-sm w-full" onClick={() => setSeismicMode(false)}>
          {S.closeBtn}
        </button>
      </div>
    </div>
  );
}
