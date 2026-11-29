import { useEffect, useState, useRef } from 'react';
import { tour } from '@/content/tour';
import { ui } from '@/content/ui';
import { useEarth } from '@/store/earth';
import { playChime, startTourAudio, stopTourAudio, toggleTourMute, getTourMute } from '@/lib/tourAudio';

const T = ui.tour;

/** Applies the state of a tour step to the globe cleanly, clearing conflicting panels. */
function applyStep(i: number) {
  const step = tour[i];
  useEarth.getState().select(step.layerId);
  const s = useEarth.getState();
  useEarth.setState({
    view: s.view === 'closed' || s.view === 'explode' ? 'wedge' : s.view,
    overlays: { ...s.overlays, ...step.overlays },
    depthKm: step.depthKm,
    autoRotate: false,
    hidden: {},
    seismicMode: false,
    selectedVolcanoId: null,
    volcanoPanelOpen: false,
    selectedCosmosId: null,
    solarPanelOpen: false,
    selectedSatelliteId: null,
    selectedEarthquake: null,
    boreholeModalOpen: false,
  });
  playChime(300 + i * 40);
}

export function Tour({ showDetails }: { showDetails?: () => void }) {
  const i = useEarth((s) => s.tourStep);
  const setStep = useEarth((s) => s.setTourStep);
  const [autoPlay, setAutoPlay] = useState(false);
  const [muted, setMuted] = useState(getTourMute);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);

  const endTour = () => {
    stopTourAudio();
    setAutoPlay(false);
    useEarth.setState({ depthKm: null, tourStep: null });
  };

  useEffect(() => {
    if (i !== null) {
      applyStep(i);
      startTourAudio(tour[i].depthKm);
      setProgress(0);
      return () => {
        stopTourAudio();
      };
    } else {
      stopTourAudio();
      setAutoPlay(false);
    }
  }, [i]);

  // Auto-play timer
  useEffect(() => {
    if (!autoPlay || i === null) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const interval = 100;
    const duration = 8000; // 8 seconds per slide
    const increment = (interval / duration) * 100;

    timerRef.current = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          if (i < tour.length - 1) {
            setStep(i + 1);
          } else {
            endTour();
          }
          return 0;
        }
        return p + increment;
      });
    }, interval);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [autoPlay, i, setStep]);

  if (i === null) return null;
  const step = tour[i];
  const last = i === tour.length - 1;

  const handleMuteToggle = () => {
    const nextMuted = toggleTourMute();
    setMuted(nextMuted);
    if (!nextMuted) playChime(520);
  };

  return (
    <section
      aria-label={ui.explore.actions.tour}
      className="card pointer-events-auto relative w-[min(94vw,32rem)] overflow-hidden p-4 shadow-2xl"
      aria-live="polite"
    >
      {/* Auto-play progress line */}
      {autoPlay && (
        <div
          className="absolute top-0 left-0 h-1 bg-accent transition-all ease-linear"
          style={{ width: `${progress}%` }}
        />
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="rounded bg-accent/20 px-2 py-0.5 text-[10px] font-bold text-accent uppercase tracking-wider">
              {T.step} {i + 1} / {tour.length}
            </span>
            <span className="text-xs text-muted">
              {step.depthKm > 0 ? `+${step.depthKm} km (Atmosfer)` : `${step.depthKm} km (Interior)`}
            </span>
          </div>
          <h2 className="text-base font-bold text-ink leading-tight mt-1">{step.title}</h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            className="btn btn-sm !w-7 !p-0"
            onClick={handleMuteToggle}
            title={muted ? 'Nyalakan Audio Sintesis' : 'Bisukan Audio'}
            aria-label="Toggle Audio"
          >
            {muted ? '🔇' : '🔊'}
          </button>
          <button
            className="btn btn-sm !w-7 !p-0"
            onClick={endTour}
            aria-label={T.close}
          >
            ✕
          </button>
        </div>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-muted">{step.text}</p>

      {/* Controller toolbar */}
      <div className="mt-3.5 flex items-center gap-2 border-t border-line pt-2.5">
        <button
          className="btn btn-sm"
          disabled={i === 0}
          onClick={() => setStep(i - 1)}
          aria-label={ui.common.prev}
        >
          ← {ui.common.prev}
        </button>

        <button
          className="btn btn-sm"
          onClick={() => setAutoPlay(!autoPlay)}
          title={autoPlay ? 'Jeda otomatis' : 'Mulai putar otomatis (8 detik/langkah)'}
        >
          {autoPlay ? '⏸ Jeda' : '▶ Putar Otomatis'}
        </button>

        <div className="flex flex-1 justify-center gap-1" aria-hidden>
          {tour.map((_, k) => (
            <button
              key={k}
              onClick={() => setStep(k)}
              aria-label={`Ke langkah ${k + 1}`}
              className={`h-1.5 rounded-full transition-all ${k === i ? 'w-4 bg-accent' : 'w-1.5 bg-line hover:bg-slate-400'}`}
            />
          ))}
        </div>

        {showDetails && (
          <button className="btn btn-sm" onClick={showDetails}>
            {T.details}
          </button>
        )}

        <button
          className="btn btn-sm btn-primary"
          onClick={() => (last ? endTour() : setStep(i + 1))}
        >
          {last ? T.end : `${ui.common.next} →`}
        </button>
      </div>
    </section>
  );
}
