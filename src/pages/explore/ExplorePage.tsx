import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { discontinuities, layerById, layers } from '@/content/layers';
import { volcanoById } from '@/content/volcanoes';
import { celestialBodyById } from '@/content/solarSystem';
import { satelliteById } from '@/content/satellites';
import { ui } from '@/content/ui';
import { useEarth } from '@/store/earth';
import { overlayEls } from '@/scene/earth/live';
import { hasWebGL, useEscape, useIsMobile } from '@/ui/hooks';
import { CrossSection2D } from '@/ui/CrossSection2D';
import { Sheet } from '@/ui/Sheet';
import { ActionBar } from './ActionBar';
import { InfoPanel } from './InfoPanel';
import { LayerList } from './LayerList';
import { Onboarding } from './Onboarding';
import { useUrlSync } from './useUrlSync';
import { Journey, journeyLabel } from './Journey';
import { Tour } from './Tour';
import { QuizButton } from '@/ui/Quiz';
import { scaleMarkers } from '@/content/markers';
import { fmtAuto } from '@/lib/format';
import type { OverlayKey } from '@/store/earth';
import { BoreholeModal } from './BoreholeModal';
import { EarthquakeCard } from './EarthquakeCard';
import { PresentationControls } from './PresentationControls';
import { VolcanoPanel } from './VolcanoPanel';
import { SolarPanel } from './SolarPanel';
import { SatelliteCard } from './SatelliteCard';
import { SeismicSimPanel } from './SeismicSimPanel';
import { exportScientificDiagram } from '@/lib/exportDiagram';

const EarthScene = lazy(() => import('@/scene/earth/EarthScene'));

const labelIds = [
  ...layers.filter((l) => (l.realm === 'interior' && !l.variantOf) || l.realm === 'atmosphere' || ['ocean', 'ozone-layer', 'ionosphere'].includes(l.id)).map((l) => l.id),
];

function Labels() {
  const select = useEarth((s) => s.select);
  const selectedId = useEarth((s) => s.selectedId);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {labelIds.map((id) => (
        <button
          key={id}
          tabIndex={-1}
          ref={(el) => {
            if (el) overlayEls.labels.set(id, el);
            else overlayEls.labels.delete(id);
          }}
          onClick={() => select(id)}
          className="label3d absolute left-0 top-0 cursor-pointer"
          style={{
            opacity: 0,
            transform: 'translate(-999px,-999px)',
            borderColor: selectedId === id ? 'var(--accent)' : undefined,
            color: selectedId === id ? '#fde68a' : undefined,
          }}
        >
          <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: layerById.get(id)!.color }} />
          {id === 'ocean' ? 'Lautan' : layerById.get(id)!.name}
        </button>
      ))}
      {discontinuities.map((d) => (
        <div
          key={d.id}
          ref={(el) => {
            if (el) overlayEls.labels.set(`disc:${d.id}`, el);
            else overlayEls.labels.delete(`disc:${d.id}`);
          }}
          className="label3d absolute left-0 top-0 !border-dashed !text-[11px] !font-semibold italic"
          style={{ opacity: 0, transform: 'translate(-999px,-999px)' }}
          title={`${ui.explore.discontinuity}: ${d.meaning}`}
        >
          {d.name}
        </div>
      ))}
      {scaleMarkers.map((m) => (
        <div
          key={m.id}
          ref={(el) => {
            if (el) overlayEls.labels.set(`mk:${m.id}`, el);
            else overlayEls.labels.delete(`mk:${m.id}`);
          }}
          className="label3d absolute left-0 top-0 !text-[11px]"
          style={{ opacity: 0, transform: 'translate(-999px,-999px)', marginLeft: 12 }}
          title={m.note}
        >
          {m.name} · {m.altKm > 0 ? '+' : '−'}
          {fmtAuto(Math.abs(m.altKm))} km{m.verified ? '' : ` (${ui.common.needsVerification})`}
        </div>
      ))}
      <div
        ref={(el) => {
          if (el) overlayEls.labels.set('ov:magnetosphere', el);
          else overlayEls.labels.delete('ov:magnetosphere');
        }}
        className="label3d absolute left-0 top-0 !border-cyan-300/60 !text-cyan-100"
        style={{ opacity: 0, transform: 'translate(-999px,-999px)' }}
      >
        {ui.explore.overlays.magnetosphereLabel}
      </div>
      <JourneyLabel />
    </div>
  );
}

function JourneyLabel() {
  const depthKm = useEarth((s) => s.depthKm);
  return (
    <div
      ref={(el) => {
        if (el) overlayEls.labels.set('journey', el);
        else overlayEls.labels.delete('journey');
      }}
      className="label3d absolute left-0 top-0 !border-amber-300 !bg-amber-300 !text-black"
      style={{ opacity: 0, transform: 'translate(-999px,-999px)', marginTop: -22 }}
    >
      {depthKm !== null ? journeyLabel(depthKm) : ''}
    </div>
  );
}

const OVERLAY_KEYS: OverlayKey[] = [
  'atmosphere',
  'discontinuities',
  'markers',
  'karman',
  'ozone',
  'plates',
  'ringOfFire',
  'volcanoes',
  'mantlePlumes',
  'solarSystem',
  'orbitLines',
  'satellites',
  'tides',
  'earthquakes',
  'magnetosphere',
  'aurora',
];

function OverlayMenu({ onClose, rightOffset }: { onClose: () => void; rightOffset?: number }) {
  const overlays = useEarth((s) => s.overlays);
  const toggle = useEarth((s) => s.toggleOverlay);
  const xrayMantle = useEarth((s) => s.xrayMantle);
  const setXrayMantle = useEarth((s) => s.setXrayMantle);
  const view = useEarth((s) => s.view);
  const setView = useEarth((s) => s.setView);
  const O = ui.explore.overlays;

  return (
    <div
      className="card absolute right-3 top-14 z-30 grid w-80 gap-1 p-2.5 shadow-2xl border border-line bg-panel"
      style={rightOffset !== undefined ? { right: rightOffset } : undefined}
      role="group"
      aria-label={O.title}
    >
      <div className="flex items-center justify-between px-1 mb-1 border-b border-line pb-1.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted">{O.title}</h2>
        <button className="btn btn-sm !px-2.5" onClick={onClose} aria-label={ui.common.close}>
          ✕
        </button>
      </div>
      <div className="max-h-72 overflow-y-auto space-y-0.5 scroll-thin pr-1">
        {OVERLAY_KEYS.map((k) => (
          <button
            key={k}
            role="switch"
            aria-checked={overlays[k]}
            className="flex min-h-11 sm:min-h-9 w-full items-center gap-2 rounded px-2 text-left text-xs font-medium hover:bg-panel2 transition-colors"
            onClick={() => {
              toggle(k);
              if (
                !overlays[k] &&
                view === 'closed' &&
                !['plates', 'ringOfFire', 'volcanoes', 'solarSystem', 'orbitLines', 'satellites', 'tides', 'earthquakes', 'magnetosphere', 'aurora'].includes(k)
              ) {
                setView('wedge');
              }
            }}
          >
            <span
              aria-hidden
              className={`grid h-4 w-7 shrink-0 items-center rounded-full px-0.5 transition-colors ${
                overlays[k] ? 'bg-accent' : 'bg-line'
              }`}
            >
              <span
                className={`h-3 w-3 rounded-full bg-white transition-transform ${
                  overlays[k] ? 'translate-x-3' : ''
                }`}
              />
            </span>
            <span className="truncate">{O[k]}</span>
          </button>
        ))}

        {/* Quick Mantle X-Ray toggle inside overlays menu */}
        <button
          role="switch"
          aria-checked={xrayMantle}
          className="flex min-h-9 w-full items-center gap-2 rounded px-2 text-left text-xs font-medium hover:bg-panel2 transition-colors"
          onClick={() => setXrayMantle(!xrayMantle)}
        >
          <span
            aria-hidden
            className={`grid h-4 w-7 shrink-0 items-center rounded-full px-0.5 transition-colors ${
              xrayMantle ? 'bg-accent' : 'bg-line'
            }`}
          >
            <span
              className={`h-3 w-3 rounded-full bg-white transition-transform ${
                xrayMantle ? 'translate-x-3' : ''
              }`}
            />
          </span>
          <span className="truncate">{O.xrayMantle}</span>
        </button>
      </div>
      <p className="px-1 text-[10px] leading-tight text-muted border-t border-line pt-1.5 mt-1">
        {O.needsCut} {overlays.plates && O.platesCredit}
      </p>
    </div>
  );
}

function HoverTip() {
  const hoveredId = useEarth((s) => s.hoveredId);
  const hoveredVolcanoId = useEarth((s) => s.hoveredVolcanoId);
  const hoveredCosmosId = useEarth((s) => s.hoveredCosmosId);
  const hoveredSatelliteId = useEarth((s) => s.hoveredSatelliteId);
  const layer = hoveredId ? layerById.get(hoveredId) : null;
  const volcano = hoveredVolcanoId ? volcanoById.get(hoveredVolcanoId) : null;
  const cosmos = hoveredCosmosId ? celestialBodyById.get(hoveredCosmosId) : null;
  const satellite = hoveredSatelliteId ? satelliteById.get(hoveredSatelliteId) : null;
  const shown = !!(volcano || cosmos || satellite || layer);
  return (
    <div
      ref={(el) => void (overlayEls.tooltip = el)}
      className="pointer-events-none absolute left-0 top-0 z-20 rounded-md border border-line bg-panel/95 px-2.5 py-1.5 text-xs text-ink shadow-lg"
      style={{ opacity: shown ? 1 : 0, transition: 'opacity .15s' }}
      aria-hidden
    >
      {volcano ? (
        <>
          <div className="text-xs font-bold">{volcano.name}</div>
          <div className="opacity-75 text-[11px]">
            {ui.explore.volcanoes.types[volcano.volcanoType].split(' ')[0]} ·{' '}
            {volcano.veiMax !== null ? `VEI ${volcano.veiMax}` : volcano.region}
          </div>
        </>
      ) : satellite ? (
        <>
          <div className="text-xs font-bold">{satellite.name}</div>
          <div className="opacity-75 text-[11px]">
            {satellite.orbitType} · {satellite.altitudeKm.toLocaleString('id-ID')} km · {ui.explore.hoverHint}
          </div>
        </>
      ) : cosmos ? (
        <>
          <div className="text-xs font-bold">{cosmos.name}</div>
          <div className="opacity-75 text-[11px]">
            {ui.explore.cosmos.categories[cosmos.category]} · {ui.explore.hoverHint}
          </div>
        </>
      ) : (
        <>
          <div className="text-xs font-bold">{layer?.name}</div>
          <div className="opacity-75 text-[11px]">{ui.explore.hoverHint}</div>
        </>
      )}
    </div>
  );
}

export default function ExplorePage() {
  useUrlSync();
  const mobile = useIsMobile();
  const webgl = useMemo(hasWebGL, []);
  const selectedId = useEarth((s) => s.selectedId);
  const selectedVolcanoId = useEarth((s) => s.selectedVolcanoId);
  const volcanoPanelOpen = useEarth((s) => s.volcanoPanelOpen);
  const setVolcanoPanelOpen = useEarth((s) => s.setVolcanoPanelOpen);
  const selectVolcano = useEarth((s) => s.selectVolcano);
  const selectedCosmosId = useEarth((s) => s.selectedCosmosId);
  const solarPanelOpen = useEarth((s) => s.solarPanelOpen);
  const setSolarPanelOpen = useEarth((s) => s.setSolarPanelOpen);
  const selectCosmos = useEarth((s) => s.selectCosmos);
  const selectedSatelliteId = useEarth((s) => s.selectedSatelliteId);
  const selectSatellite = useEarth((s) => s.selectSatellite);
  const satellitesOverlay = useEarth((s) => s.overlays.satellites);
  const seismicMode = useEarth((s) => s.seismicMode);
  const setSeismicMode = useEarth((s) => s.setSeismicMode);
  const scaleMode = useEarth((s) => s.scaleMode);
  const view = useEarth((s) => s.view);
  const setScaleMode = useEarth((s) => s.setScaleMode);
  const select = useEarth((s) => s.select);
  const selected = selectedId ? (layerById.get(selectedId) ?? null) : null;
  const selectedVolcano = selectedVolcanoId ? (volcanoById.get(selectedVolcanoId) ?? null) : null;
  const selectedCosmos =
    selectedCosmosId && selectedCosmosId !== 'panorama' ? (celestialBodyById.get(selectedCosmosId) ?? null) : null;
  const selectedSatellite = selectedSatelliteId ? (satelliteById.get(selectedSatelliteId) ?? null) : null;
  const rightVolcanoOpen = volcanoPanelOpen || !!selectedVolcano;
  const rightSolarOpen = solarPanelOpen || (!!selectedCosmosId && selectedCosmosId !== 'earth');
  const rightSatelliteOpen = !!selectedSatellite;
  const rightSeismicOpen = seismicMode;
  const rightPanelOpen = !!selected || rightVolcanoOpen || rightSolarOpen || rightSatelliteOpen || rightSeismicOpen;
  const [listOpen, setListOpen] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const depthKm = useEarth((s) => s.depthKm);
  const setDepthKm = useEarth((s) => s.setDepthKm);
  const tourStep = useEarth((s) => s.tourStep);
  const setTourStep = useEarth((s) => s.setTourStep);
  const presentationMode = useEarth((s) => s.presentationMode);
  const setPresentationMode = useEarth((s) => s.setPresentationMode);
  const boreholeModalOpen = useEarth((s) => s.boreholeModalOpen);
  const setBoreholeModalOpen = useEarth((s) => s.setBoreholeModalOpen);

  const touring = tourStep !== null;
  const journeyOn = depthKm !== null && !touring;

  const toggleJourney = useCallback(() => {
    const s = useEarth.getState();
    if (s.depthKm !== null) return setDepthKm(null);
    if (s.view === 'closed' || s.view === 'explode') s.setView('wedge');
    setDepthKm(0);
  }, [setDepthKm]);

  const [help, setHelp] = useState(() => {
    try {
      return !localStorage.getItem('bl-onboarded');
    } catch {
      return false;
    }
  });

  const closeHelp = useCallback(() => {
    setHelp(false);
    try {
      localStorage.setItem('bl-onboarded', '1');
    } catch {
      /* ignore */
    }
  }, []);

  useEscape(
    useCallback(() => {
      if (presentationMode) setPresentationMode(false);
      else if (boreholeModalOpen) setBoreholeModalOpen(false);
      else if (listOpen) setListOpen(false);
      else if (selectedVolcanoId) selectVolcano(null);
      else if (volcanoPanelOpen) setVolcanoPanelOpen(false);
      else if (selectedSatelliteId) selectSatellite(null);
      else if (seismicMode) setSeismicMode(false);
      else if (selectedCosmosId && selectedCosmosId !== 'panorama' && selectedCosmosId !== 'earth') selectCosmos('panorama');
      else if (solarPanelOpen) setSolarPanelOpen(false);
      else select(null);
    }, [
      presentationMode,
      setPresentationMode,
      boreholeModalOpen,
      setBoreholeModalOpen,
      listOpen,
      selectedVolcanoId,
      selectVolcano,
      volcanoPanelOpen,
      setVolcanoPanelOpen,
      selectedSatelliteId,
      selectSatellite,
      seismicMode,
      setSeismicMode,
      selectedCosmosId,
      selectCosmos,
      solarPanelOpen,
      setSolarPanelOpen,
      select,
    ]),
    !help,
  );

  // Keyboard shortcut 'P' for Presentation Mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        const next = !useEarth.getState().presentationMode;
        setPresentationMode(next);
        if (next && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => undefined);
        } else if (!next && document.fullscreenElement) {
          document.exitFullscreen().catch(() => undefined);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setPresentationMode]);

  useEffect(() => {
    if (mobile && selectedId) setListOpen(false);
  }, [mobile, selectedId]);

  const handleExportDiagram = useCallback(async () => {
    setExportNotice('Menyiapkan gambar resolusi tinggi...');
    try {
      const ok = await exportScientificDiagram({
        layer: selected,
        volcano: selectedVolcano,
        scaleMode,
        viewMode: view,
      });
      if (ok) {
        setExportNotice('Diagram berhasil diekspor sebagai PNG!');
      } else {
        setExportNotice('Gagal mengekspor diagram.');
      }
    } catch {
      setExportNotice('Gagal mengekspor diagram.');
    }
    setTimeout(() => setExportNotice(null), 3000);
  }, [selected, selectedVolcano, scaleMode, view]);

  const handlePresent = useCallback(() => {
    setPresentationMode(true);
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => undefined);
    }
  }, [setPresentationMode]);

  const B = ui.explore.scaleBadge;
  const sheetOpen =
    mobile &&
    !touring &&
    (!!selected || journeyOn || rightVolcanoOpen || rightSolarOpen || rightSatelliteOpen || rightSeismicOpen);

  const toggleSatellites = useCallback(() => {
    const st = useEarth.getState();
    const isOn = st.overlays.satellites || !!st.selectedSatelliteId;
    if (isOn) {
      useEarth.setState({
        selectedSatelliteId: null,
        overlays: { ...st.overlays, satellites: false },
      });
    } else {
      st.selectSatellite('iss');
    }
  }, []);

  return (
    <div className="relative h-full overflow-hidden bg-[#03050c] text-ink">
      <div className="absolute inset-x-0 top-0" style={{ bottom: sheetOpen ? '46dvh' : 0 }}>
        {webgl ? (
          <Suspense fallback={<div className="grid h-full place-items-center text-slate-400">{ui.common.loading}</div>}>
            <EarthScene />
          </Suspense>
        ) : (
          <div className="flex h-full flex-col items-center gap-2 p-3">
            <p className="card max-w-xl p-3 text-sm">{ui.explore.noWebgl}</p>
            <CrossSection2D className="min-h-0 w-full flex-1" />
          </div>
        )}
        {webgl && <Labels />}
        {webgl && <HoverTip />}
        <p className="sr-only" role="status" aria-live="polite">
          {selected ? `${selected.name}. ${selected.summary}` : ui.explore.sceneLabel}
        </p>

        {/* Floating toast notice */}
        {exportNotice && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-40 rounded-md border border-line bg-panel/95 px-3 py-1.5 text-xs font-semibold text-accent shadow-xl backdrop-blur">
            {exportNotice}
          </div>
        )}

        {!presentationMode && (
          <>
            {mobile ? (
              <div className="pointer-events-none absolute inset-x-2 top-2 z-10 flex flex-wrap items-center justify-between gap-1.5">
                <button
                  className="btn btn-sm pointer-events-auto shadow-md"
                  onClick={() => setListOpen(true)}
                  aria-expanded={listOpen}
                >
                  <svg aria-hidden className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M4 7h16M4 12h16M4 17h10" />
                  </svg>
                  <span>{ui.explore.actions.layers}</span>
                </button>

                <div className="pointer-events-auto flex items-center gap-1.5">
                  <button
                    className="btn btn-sm shadow-md"
                    onClick={() => setScaleMode(scaleMode === 'true' ? 'exaggerated' : 'true')}
                    title={scaleMode === 'true' ? B.trueHint : B.exaggeratedHint}
                  >
                    <span
                      aria-hidden
                      className={`h-2 w-2 shrink-0 rounded-full ${scaleMode === 'true' ? 'bg-ok' : 'bg-warn'}`}
                    />
                    <span className="hidden xs:inline">{scaleMode === 'true' ? B.true : B.exaggerated}</span>
                    <span className="xs:hidden">{scaleMode === 'true' ? '1:1' : 'Skala'}</span>
                  </button>
                  <QuizButton module="earth" className="btn btn-sm shadow-md" />
                  <button
                    className="btn btn-sm shadow-md"
                    aria-expanded={overlayOpen}
                    aria-label={ui.explore.actions.overlays}
                    onClick={() => setOverlayOpen((v) => !v)}
                  >
                    <svg aria-hidden className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="12 2 2 7 12 12 22 7 12 2" />
                      <polyline points="2 12 12 17 22 12" />
                      <polyline points="2 17 12 22 22 17" />
                    </svg>
                    <span className="hidden sm:inline">{ui.explore.actions.overlays}</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <aside className="card absolute bottom-20 left-3 top-3 z-10 flex w-64 flex-col overflow-hidden">
                  <LayerList />
                </aside>

                {journeyOn && (
                  <aside
                    aria-label={ui.explore.journey.title}
                    className="card absolute bottom-20 left-[17rem] top-3 z-10 flex w-[21rem] flex-col overflow-hidden"
                  >
                    <Journey onClose={() => setDepthKm(null)} />
                  </aside>
                )}

                <div
                  className="absolute top-3 z-10 flex items-center gap-1.5 transition-[right] duration-200 ease-out"
                  style={{ right: rightPanelOpen ? 404 : 12 }}
                >
                  <button
                    className="btn btn-sm"
                    onClick={() => setScaleMode(scaleMode === 'true' ? 'exaggerated' : 'true')}
                    title={scaleMode === 'true' ? B.trueHint : B.exaggeratedHint}
                  >
                    <span
                      aria-hidden
                      className={`h-2 w-2 shrink-0 rounded-full ${scaleMode === 'true' ? 'bg-ok' : 'bg-warn'}`}
                    />
                    <span>{scaleMode === 'true' ? B.true : B.exaggerated}</span>
                  </button>

                  <QuizButton module="earth" className="btn btn-sm" />

                  <button
                    className="btn btn-sm"
                    aria-expanded={overlayOpen}
                    onClick={() => setOverlayOpen((v) => !v)}
                  >
                    <svg aria-hidden className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="12 2 2 7 12 12 22 7 12 2" />
                      <polyline points="2 12 12 17 22 12" />
                      <polyline points="2 17 12 22 22 17" />
                    </svg>
                    <span>{ui.explore.actions.overlays}</span>
                  </button>
                </div>
              </>
            )}

            {overlayOpen && (
              <OverlayMenu
                onClose={() => setOverlayOpen(false)}
                rightOffset={mobile ? undefined : rightPanelOpen ? 404 : 12}
              />
            )}

            <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              <Tour showDetails={mobile ? () => setTourStep(null) : undefined} />
              <ActionBar
                onHelp={() => setHelp(true)}
                onTour={() => setTourStep(touring ? null : 0)}
                onJourney={toggleJourney}
                onVolcanoes={() => setVolcanoPanelOpen(!rightVolcanoOpen)}
                volcanoesOpen={rightVolcanoOpen}
                onSolarSystem={() => setSolarPanelOpen(!rightSolarOpen)}
                solarOpen={rightSolarOpen}
                onSatellites={toggleSatellites}
                satellitesOpen={satellitesOverlay || rightSatelliteOpen}
                onSeismic={() => setSeismicMode(!seismicMode)}
                seismicOpen={seismicMode}
                onBorehole={() => setBoreholeModalOpen(true)}
                onExport={handleExportDiagram}
                onPresent={handlePresent}
                journeyOn={journeyOn}
                compact={sheetOpen || touring}
              />
            </div>
          </>
        )}
      </div>

      {mobile && listOpen && (
        <div className="absolute inset-0 z-40 bg-black/60" onClick={() => setListOpen(false)}>
          <aside
            className="card absolute bottom-2 left-2 top-2 flex w-72 max-w-[86vw] flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="btn btn-sm absolute right-2 top-2 !px-2.5"
              onClick={() => setListOpen(false)}
              aria-label={ui.common.close}
            >
              ✕
            </button>
            <LayerList />
          </aside>
        </div>
      )}

      {mobile && journeyOn && !selected && !touring && !presentationMode && (
        <Sheet label={ui.explore.journey.title}>
          <Journey compact onClose={() => setDepthKm(null)} />
        </Sheet>
      )}

      {selected &&
        !presentationMode &&
        !(mobile && touring) &&
        (mobile ? (
          <Sheet label={selected.name}>
            <InfoPanel layer={selected} />
          </Sheet>
        ) : (
          <aside
            aria-label={selected.name}
            className="card absolute bottom-20 right-3 top-3 z-20 flex w-[380px] flex-col shadow-2xl"
          >
            <InfoPanel layer={selected} />
          </aside>
        ))}

      {!selected &&
        rightVolcanoOpen &&
        !presentationMode &&
        !(mobile && touring) &&
        (mobile ? (
          <Sheet label={selectedVolcano?.name ?? ui.explore.volcanoes.panelTitle}>
            <VolcanoPanel compact />
          </Sheet>
        ) : (
          <aside
            aria-label={selectedVolcano?.name ?? ui.explore.volcanoes.panelTitle}
            className="card absolute bottom-20 right-3 top-3 z-20 flex w-[380px] flex-col overflow-hidden shadow-2xl"
          >
            <VolcanoPanel />
          </aside>
        ))}

      {!selected &&
        !rightVolcanoOpen &&
        !rightSatelliteOpen &&
        !rightSeismicOpen &&
        rightSolarOpen &&
        !presentationMode &&
        !(mobile && touring) &&
        (mobile ? (
          <Sheet label={selectedCosmos?.name ?? ui.explore.cosmos.panelTitle}>
            <SolarPanel compact />
          </Sheet>
        ) : (
          <aside
            aria-label={selectedCosmos?.name ?? ui.explore.cosmos.panelTitle}
            className="card absolute bottom-20 right-3 top-3 z-20 flex w-[380px] flex-col overflow-hidden shadow-2xl"
          >
            <SolarPanel />
          </aside>
        ))}

      {!selected &&
        !rightVolcanoOpen &&
        rightSatelliteOpen &&
        !presentationMode &&
        !(mobile && touring) &&
        (mobile ? (
          <Sheet label={selectedSatellite?.name ?? ui.explore.satellites.panelTitle}>
            <SatelliteCard compact />
          </Sheet>
        ) : (
          <aside
            aria-label={selectedSatellite?.name ?? ui.explore.satellites.panelTitle}
            className="card absolute bottom-20 right-3 top-3 z-20 flex w-[380px] flex-col overflow-hidden shadow-2xl"
          >
            <SatelliteCard />
          </aside>
        ))}

      {!selected &&
        !rightVolcanoOpen &&
        !rightSatelliteOpen &&
        rightSeismicOpen &&
        !presentationMode &&
        !(mobile && touring) &&
        (mobile ? (
          <Sheet label={ui.explore.seismic.panelTitle}>
            <SeismicSimPanel compact />
          </Sheet>
        ) : (
          <aside
            aria-label={ui.explore.seismic.panelTitle}
            className="card absolute bottom-20 right-3 top-3 z-20 flex w-[380px] flex-col overflow-hidden shadow-2xl"
          >
            <SeismicSimPanel />
          </aside>
        ))}

      {/* Presentation Controller HUD */}
      <PresentationControls />

      {/* Selected 3D Earthquake Card */}
      <EarthquakeCard />

      {/* Kola Superdeep Borehole Comparison Modal */}
      {boreholeModalOpen && <BoreholeModal onClose={() => setBoreholeModalOpen(false)} />}

      {help && <Onboarding onClose={closeHelp} />}
    </div>
  );
}
