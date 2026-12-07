import { ui } from '@/content/ui';
import { useEarth } from '@/store/earth';
import { SliderField } from '@/ui/SliderField';

const A = ui.explore.actions;
const G = ui.explore.grouping;

type Props = {
  onHelp: () => void;
  onTour: () => void;
  onJourney: () => void;
  onVolcanoes?: () => void;
  volcanoesOpen?: boolean;
  onSolarSystem?: () => void;
  solarOpen?: boolean;
  onSatellites?: () => void;
  satellitesOpen?: boolean;
  onSeismic?: () => void;
  seismicOpen?: boolean;
  onBorehole?: () => void;
  onExport?: () => void;
  onPresent?: () => void;
  journeyOn: boolean;
  compact?: boolean;
};

function IconCosmos() {
  return (
    <svg aria-hidden className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.25" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-22 12 12)" />
      <circle cx="19" cy="9" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconSatellite() {
  return (
    <svg aria-hidden className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="6" height="6" rx="1" transform="rotate(45 12 12)" />
      <path d="m4.5 10.5 3-3 2.5 2.5-3 3zM14 14l2.5-2.5 3 3-2.5 2.5z" />
      <path d="M7 17a5 5 0 0 0 5 0" />
    </svg>
  );
}

function IconSeismic() {
  return (
    <svg aria-hidden className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12h3l2.2-5 3.2 10 3.2-12 2.6 9 1.8-2H22" />
    </svg>
  );
}

function IconVolcano() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M3 20 L9 8 L11 9.5 L13 9.5 L15 8 L21 20 Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M10.5 7.5 Q12 4.5 13.5 7.5" stroke="#f59e0b" />
    </svg>
  );
}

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

function IconDrill() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2v14M9 16l3 6 3-6M8 6h8M6 10h12" />
    </svg>
  );
}

function IconCamera() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

function IconPresent() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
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
export function ActionBar({
  onHelp,
  onTour,
  onJourney,
  onVolcanoes,
  volcanoesOpen,
  onSolarSystem,
  solarOpen,
  onSatellites,
  satellitesOpen,
  onSeismic,
  seismicOpen,
  onBorehole,
  onExport,
  onPresent,
  journeyOn,
  compact,
}: Props) {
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
    <div className="pointer-events-none flex flex-col items-center gap-2">
      {view === 'wedge' && !compact && (
        <div className="card pointer-events-auto w-[min(92vw,24rem)] px-3 py-2 shadow-lg">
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
        className="card scroll-thin pointer-events-auto flex max-w-[calc(100vw-1.5rem)] items-center gap-1.5 overflow-x-auto p-1.5 shadow-xl"
      >
        <button
          className="btn btn-sm shrink-0"
          aria-pressed={view === 'wedge'}
          onClick={() => toggle('wedge')}
        >
          <IconWedge /> <span>{A.cut}</span>
        </button>

        <button
          className="btn btn-sm shrink-0"
          aria-pressed={view === 'half'}
          onClick={() => toggle('half')}
        >
          <IconHalf /> <span>{A.half}</span>
        </button>

        <button
          className="btn btn-sm shrink-0"
          aria-pressed={view === 'explode'}
          onClick={() => toggle('explode')}
        >
          <IconPeel /> <span>{A.peel}</span>
        </button>

        <span className="mx-0.5 h-5 w-px shrink-0 bg-line" aria-hidden />

        <button
          className="btn btn-sm shrink-0"
          aria-pressed={scaleMode === 'true'}
          title={scaleMode === 'true' ? ui.explore.scaleBadge.trueHint : ui.explore.scaleBadge.exaggeratedHint}
          onClick={() => setScaleMode(scaleMode === 'true' ? 'exaggerated' : 'true')}
        >
          <IconScale /> <span>{scaleMode === 'true' ? A.scaleTrue : A.scaleEx}</span>
        </button>

        <button
          className="btn btn-sm shrink-0"
          title={`${G.label}: ${grouping === 'compositional' ? G.compositionalHint : G.mechanicalHint}`}
          aria-label={`${G.label}: ${grouping === 'compositional' ? G.compositional : G.mechanical}`}
          onClick={() => setGrouping(grouping === 'compositional' ? 'mechanical' : 'compositional')}
        >
          <IconLayers /> <span>{grouping === 'compositional' ? G.compositional : G.mechanical}</span>
        </button>

        <button
          className="btn btn-sm shrink-0"
          aria-pressed={journeyOn}
          onClick={onJourney}
        >
          <IconProbe /> <span>{A.journey}</span>
        </button>

        {onVolcanoes && (
          <button
            className="btn btn-sm shrink-0"
            aria-pressed={volcanoesOpen}
            onClick={onVolcanoes}
            title="Peta Gunung Api 3D Dunia & Jalur Magma (Mantle Plume)"
          >
            <IconVolcano /> <span>{A.volcanoes}</span>
          </button>
        )}

        {onSolarSystem && (
          <button
            className="btn btn-sm shrink-0"
            aria-pressed={solarOpen}
            onClick={onSolarSystem}
            title="Jelajahi Tata Surya, Fase Bulan & Gerhana"
          >
            <IconCosmos /> <span>{A.solarSystem}</span>
          </button>
        )}

        {onSatellites && (
          <button
            className="btn btn-sm shrink-0"
            aria-pressed={satellitesOpen}
            onClick={onSatellites}
            title="Satelit Orbit (ISS, GPS, GEO) & Sabuk Radiasi Van Allen"
          >
            <IconSatellite /> <span>{A.satellites}</span>
          </button>
        )}

        {onSeismic && (
          <button
            className="btn btn-sm shrink-0"
            aria-pressed={seismicOpen}
            onClick={onSeismic}
            title="Simulator Gelombang Seismik P/S & Seismograf Virtual 3D"
          >
            <IconSeismic /> <span>{A.seismic}</span>
          </button>
        )}

        <span className="mx-0.5 h-5 w-px shrink-0 bg-line" aria-hidden />

        {onBorehole && (
          <button
            className="btn btn-sm shrink-0"
            onClick={onBorehole}
            title="Seberapa Jauh Manusia Pernah Mengebor? (Komparasi Kola vs Bumi)"
          >
            <IconDrill /> <span>Batas Bor</span>
          </button>
        )}

        <button className="btn btn-sm shrink-0" onClick={onTour}>
          <IconPlay /> <span>{A.tour}</span>
        </button>

        {onExport && (
          <button
            className="btn btn-sm shrink-0 !px-2.5"
            onClick={onExport}
            title="Ekspor Diagram Ilmiah (PNG)"
            aria-label="Ekspor Diagram"
          >
            <IconCamera />
          </button>
        )}

        {onPresent && (
          <button
            className="btn btn-sm shrink-0 !px-2.5"
            onClick={onPresent}
            title="Mode Presentasi Layar Penuh (P)"
            aria-label="Mode Presentasi"
          >
            <IconPresent />
          </button>
        )}

        <button className="btn btn-sm shrink-0 !px-2.5" onClick={resetView} title={A.reset} aria-label={A.reset}>
          <IconReset />
        </button>

        <button className="btn btn-sm shrink-0 !px-2.5 text-xs font-bold" onClick={onHelp} aria-label={A.help} title={A.help}>
          ?
        </button>
      </div>
    </div>
  );
}
