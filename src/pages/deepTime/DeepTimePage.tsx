import { Suspense, useEffect, useMemo, useState } from 'react';
import { deepTimeEpochs } from '@/content/deepTime';
import { ui } from '@/content/ui';
import { PangeaGlobe, interpolateEpoch } from '@/scene/deepTime/PangeaGlobe';
import { SourceList } from '@/ui/SourceList';
import { hasWebGL } from '@/ui/hooks';

const D = ui.deepTime;

export default function DeepTimePage() {
  const webgl = useMemo(hasWebGL, []);
  const [progress, setProgress] = useState(0); // 0 = 300 Ma (Pangea) .. 6 = 0 Ma (Modern)
  const [playing, setPlaying] = useState(false);
  const [selectedPlateId, setSelectedPlateId] = useState<string | null>('sundaland');

  // Auto-advance paleogeographic timeline smoothly
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      setProgress((p) => {
        const next = p + dt * 0.42;
        if (next >= deepTimeEpochs.length - 1) {
          setPlaying(false);
          return deepTimeEpochs.length - 1;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const nearestIdx = Math.round(progress);
  const epoch = deepTimeEpochs[nearestIdx];
  const interp = useMemo(() => interpolateEpoch(progress), [progress]);

  return (
    <div className="scroll-thin flex h-full flex-col overflow-y-auto bg-bg text-ink">
      {/* Page Header */}
      <div className="border-b border-line bg-panel px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="page-title">{D.title}</h1>
            <p className="mt-1 max-w-3xl text-sm text-muted">{D.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-accent/40 bg-accent/15 px-3 py-1.5 text-sm font-extrabold tabular-nums text-accent">
              {interp.ageMa === 0 ? 'Masa Kini (0 Ma)' : `${interp.ageMa} Juta Tahun Lalu (Ma)`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-4 p-4 sm:p-6 lg:grid-cols-[1.35fr_1fr]">
        {/* Left: 3D Paleoglobes & Timeline Controls */}
        <div className="flex flex-col gap-3">
          <div className="card relative min-h-[380px] flex-1 overflow-hidden bg-[#030712]">
            {webgl ? (
              <Suspense fallback={<div className="grid h-full place-items-center text-sm text-slate-400">{ui.common.loading}</div>}>
                <PangeaGlobe progress={progress} selectedPlateId={selectedPlateId} />
              </Suspense>
            ) : (
              <div className="grid h-full place-items-center p-6 text-center text-sm text-muted">
                {ui.explore.noWebgl}
              </div>
            )}

            {/* Top Left Info Pill */}
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
              <span className="rounded border border-slate-700/80 bg-slate-950/85 px-2.5 py-1 text-xs font-semibold text-slate-100 backdrop-blur">
                {D.eraLabel}: {epoch.era}
              </span>
              <span className="rounded border border-slate-700/80 bg-slate-950/85 px-2.5 py-1 text-xs font-semibold text-slate-100 backdrop-blur">
                {D.co2Label}: {epoch.co2PpmApprox}
              </span>
            </div>

            {/* Chicxulub Impact Banner around 66 Ma */}
            {interp.impactStrength > 0.35 && (
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-md border border-orange-400/50 bg-orange-950/90 px-3 py-2 text-xs font-semibold text-orange-200 shadow-lg">
                {D.impactAlert}
              </div>
            )}
          </div>

          {/* Interactive Epoch Scrubber Bar */}
          <div className="card space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="label">{D.epochSlider}</span>
              <button
                className="btn btn-sm"
                aria-pressed={playing}
                onClick={() => {
                  if (!playing && progress >= deepTimeEpochs.length - 1.02) setProgress(0);
                  setPlaying((p) => !p);
                }}
              >
                {playing ? D.pause : D.play}
              </button>
            </div>

            <input
              type="range"
              aria-label={D.epochSlider}
              min={0}
              max={deepTimeEpochs.length - 1}
              step={0.02}
              value={progress}
              onChange={(e) => {
                setPlaying(false);
                setProgress(Number(e.target.value));
              }}
              className="h-2 w-full cursor-pointer accent-[var(--accent)]"
            />

            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
              {deepTimeEpochs.map((ep, idx) => (
                <button
                  key={ep.ageMa}
                  className="btn btn-sm flex-col gap-0.5 py-1.5 text-[11px]"
                  aria-pressed={nearestIdx === idx}
                  onClick={() => {
                    setPlaying(false);
                    setProgress(idx);
                  }}
                >
                  <span className="font-extrabold tabular-nums">{ep.ageMa === 0 ? '0 Ma' : `${ep.ageMa} Ma`}</span>
                  <span className="hidden truncate text-[10px] text-muted sm:inline">
                    {ep.ageMa === 300
                      ? 'Pangea'
                      : ep.ageMa === 250
                        ? 'Perm-Trias'
                        : ep.ageMa === 150
                          ? 'Jura'
                          : ep.ageMa === 100
                            ? 'Kapur'
                            : ep.ageMa === 66
                              ? 'Chicxulub'
                              : ep.ageMa === 20
                                ? 'Miosen'
                                : 'Kini'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Narrative, Nusantara Evolution & Plates */}
        <aside className="card flex flex-col gap-4 p-4 sm:p-5">
          <div className="border-b border-line pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-accent">{epoch.name}</span>
            <h2 className="mt-1 text-lg font-extrabold leading-snug">{epoch.title}</h2>
          </div>

          <div className="space-y-1.5">
            <h3 className="label">{D.globalStory}</h3>
            <p className="text-sm leading-relaxed">{epoch.summary}</p>
          </div>

          <div className="space-y-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 p-3.5">
            <h3 className="label text-accent">{D.nusantaraStory}</h3>
            <p className="text-sm leading-relaxed text-ink">{epoch.nusantaraNote}</p>
          </div>

          {/* Tracked Tectonic Plates Coordinates */}
          <div className="space-y-2">
            <h3 className="label">Posisi Lempeng Utama ({interp.ageMa} Ma)</h3>
            <div className="grid grid-cols-2 gap-1.5">
              {interp.plates.map((pl) => {
                const isSun = pl.plateId === 'sundaland';
                const active = selectedPlateId === pl.plateId;
                return (
                  <button
                    key={pl.plateId}
                    onClick={() => setSelectedPlateId(active ? null : pl.plateId)}
                    className={`flex min-h-11 sm:min-h-9 items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors ${
                      active || isSun
                        ? 'border-accent/50 bg-panel2 font-semibold'
                        : 'border-line bg-panel2/40 hover:bg-panel2'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: pl.color }} />
                      <span className="truncate">{pl.name}</span>
                    </span>
                    <span className="shrink-0 text-[10px] tabular-nums text-muted">
                      {Math.round(pl.lat)}°, {Math.round(pl.lon)}°
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-auto space-y-2 border-t border-line pt-3">
            <p className="text-[11px] leading-snug text-muted">{D.disclaimer}</p>
            <div>
              <h3 className="label mb-1">{ui.common.sources}</h3>
              <SourceList sources={epoch.sources} verified={epoch.verified} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
