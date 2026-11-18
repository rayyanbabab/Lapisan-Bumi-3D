import { ui } from '@/content/ui';
import { useEarth } from '@/store/earth';
import { SliderField } from '@/ui/SliderField';

const A = ui.explore.actions;
const G = ui.explore.grouping;

type Props = { onHelp: () => void; onTour: () => void; onJourney: () => void; journeyOn: boolean; compact?: boolean };

// Precision SVG Vector Icons
function IconWedge() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 10V4a8 8 0 0 1 8 8z" fill="currentColor" fillOpacity="0.3" />
    </svg>
  );
}

function IconHalf() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor" fillOpacity="0.4" />
    </svg>
  );
}

function IconPeel() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="3 3" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
    </svg>
  );
}

function IconScale() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M16 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1zM2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1z" />
      <path d="M7 21h10M12 3v18" />
    </svg>
  );
}

function IconLayers() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

function IconProbe() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2v20M17 7l-5-5-5 5M17 17l-5 5-5-5" />
    </svg>
  );
}

function IconPlay() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

function IconReset() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

/** Floating Aerospace Control Dock */
export function ActionBar({ onHelp, onTour, onJourney, journeyOn, compact }: Props) {
  const view = useEarth((s) => s.view);
  const cutDeg = useEarth((s) => s.cutDeg);
  const scaleMode = useEarth((s) => s.scaleMode);
  const grouping = useEarth((s) => s.grouping);
  const setView = useEarth((s) => s.setView);
  const setCutDeg = useEarth((s) => s.setCutDeg);
  const setScaleMode = useEarth((s) => s.setScaleMode);
  const setGrouping = useEarth((s) => s.setGrouping);
  const resetView = useEarth((s) => s.resetView);
  const toggle = (v: typeof view) => setView(view === v ? 'closed' : v);

  return (
    <div className="pointer-events-none flex flex-col items-center gap-2.5">
      {view === 'wedge' && !compact && (
        <div className="hud-card pointer-events-auto w-[min(92vw,26rem)] px-4 py-2.5 border border-white/12 shadow-2xl backdrop-blur-2xl">
          <SliderField
            label={ui.explore.cutAngle}
            value={Math.round(cutDeg)}
            min={0}
            max={180}
            step={5}
            unit="°"
            onChange={setCutDeg}
            presets={[
              { label: '45°', value: 45 },
              { label: '90°', value: 90 },
              { label: '135°', value: 135 },
              { label: '180°', value: 180 },
            ]}
          />
        </div>
      )}
      <div
        role="toolbar"
        aria-label={A.viewGroup}
        className="glass-dock scroll-thin pointer-events-auto flex max-w-[calc(100vw-1.5rem)] items-center gap-1.5 overflow-x-auto px-2.5 py-1.5"
      >
        <button
          className={`btn btn-sm shrink-0 !rounded-full !px-3.5 transition-all ${
            view === 'wedge'
              ? '!border-amber-500/50 !bg-amber-500/20 !text-amber-300 shadow-[0_0_14px_rgba(245,158,11,0.25)]'
              : '!bg-panel/70 hover:!bg-panel2'
          }`}
          aria-pressed={view === 'wedge'}
          onClick={() => toggle('wedge')}
        >
          <IconWedge /> <span>{A.cut}</span>
        </button>

        <button
          className={`btn btn-sm shrink-0 !rounded-full !px-3.5 transition-all ${
            view === 'half'
              ? '!border-amber-500/50 !bg-amber-500/20 !text-amber-300 shadow-[0_0_14px_rgba(245,158,11,0.25)]'
              : '!bg-panel/70 hover:!bg-panel2'
          }`}
          aria-pressed={view === 'half'}
          onClick={() => toggle('half')}
        >
          <IconHalf /> <span>{A.half}</span>
        </button>

        <button
          className={`btn btn-sm shrink-0 !rounded-full !px-3.5 transition-all ${
            view === 'explode'
              ? '!border-amber-500/50 !bg-amber-500/20 !text-amber-300 shadow-[0_0_14px_rgba(245,158,11,0.25)]'
              : '!bg-panel/70 hover:!bg-panel2'
          }`}
          aria-pressed={view === 'explode'}
          onClick={() => toggle('explode')}
        >
          <IconPeel /> <span>{A.peel}</span>
        </button>

        <span className="mx-1 h-5 w-px shrink-0 bg-white/12" aria-hidden />

        <button
          className={`btn btn-sm shrink-0 !rounded-full !px-3 transition-all ${
            scaleMode === 'true'
              ? '!border-emerald-500/50 !bg-emerald-500/15 !text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
              : '!bg-panel/70 hover:!bg-panel2'
          }`}
          aria-pressed={scaleMode === 'true'}
          title={scaleMode === 'true' ? ui.explore.scaleBadge.trueHint : ui.explore.scaleBadge.exaggeratedHint}
          onClick={() => setScaleMode(scaleMode === 'true' ? 'exaggerated' : 'true')}
        >
          <IconScale /> <span>{scaleMode === 'true' ? A.scaleTrue : A.scaleEx}</span>
        </button>

        <button
          className="btn btn-sm shrink-0 !rounded-full !px-3 !bg-panel/70 hover:!bg-panel2"
          title={`${G.label}: ${grouping === 'compositional' ? G.compositionalHint : G.mechanicalHint}`}
          aria-label={`${G.label}: ${grouping === 'compositional' ? G.compositional : G.mechanical}`}
          onClick={() => setGrouping(grouping === 'compositional' ? 'mechanical' : 'compositional')}
        >
          <IconLayers /> <span>{grouping === 'compositional' ? G.compositional : G.mechanical}</span>
        </button>

        <button
          className={`btn btn-sm shrink-0 !rounded-full !px-3 transition-all ${
            journeyOn
              ? '!border-cyan-500/50 !bg-cyan-500/20 !text-cyan-300 shadow-[0_0_14px_rgba(6,182,212,0.25)]'
              : '!bg-panel/70 hover:!bg-panel2'
          }`}
          aria-pressed={journeyOn}
          onClick={onJourney}
        >
          <IconProbe /> <span>{A.journey}</span>
        </button>

        <span className="mx-1 h-5 w-px shrink-0 bg-white/12" aria-hidden />

        <button className="btn btn-sm shrink-0 !rounded-full !px-3 !bg-panel/70 hover:!bg-panel2" onClick={onTour}>
          <IconPlay /> <span>{A.tour}</span>
        </button>

        <button className="btn btn-sm shrink-0 !rounded-full !w-9 !p-0 !bg-panel/70 hover:!bg-panel2" onClick={resetView} title={A.reset}>
          <IconReset />
        </button>

        <button className="btn btn-sm shrink-0 !rounded-full !w-9 !p-0 font-mono font-bold text-xs !bg-panel/70 hover:!bg-panel2" onClick={onHelp} aria-label={A.help}>
          ?
        </button>
      </div>
    </div>
  );
}
