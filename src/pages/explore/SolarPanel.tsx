import { useState } from 'react';
import { celestialBodies, celestialBodyById } from '@/content/solarSystem';
import type { CelestialBody } from '@/content/schema';
import { MOON_PHASE_PRESETS, analyzeMoonPhase } from '@/lib/cosmos/eclipse';
import { ui } from '@/content/ui';
import { useEarth } from '@/store/earth';
import { SliderField } from '@/ui/SliderField';
import { Tabs } from '@/ui/Tabs';
import { RichText } from '@/ui/RichText';
import { SourceList } from '@/ui/SourceList';

const C = ui.explore.cosmos;

function CosmosBadge({ body }: { body: CelestialBody }) {
  return (
    <span className="relative flex h-6 w-6 shrink-0 items-center justify-center">
      <span
        className="h-4 w-4 rounded-full border border-white/20 shadow-inner"
        style={{ background: body.color }}
      />
      {body.hasRing && (
        <span
          aria-hidden
          className="absolute h-2 w-6 -rotate-12 rounded-full border border-amber-200/70"
        />
      )}
    </span>
  );
}

function EclipseTideWidget() {
  const moonPhaseDeg = useEarth((s) => s.moonPhaseDeg);
  const setMoonPhaseDeg = useEarth((s) => s.setMoonPhaseDeg);
  const showTides = useEarth((s) => s.overlays.tides);
  const toggleOverlay = useEarth((s) => s.toggleOverlay);
  const selectCosmos = useEarth((s) => s.selectCosmos);

  const deg = moonPhaseDeg ?? 180;
  const info = analyzeMoonPhase(deg);

  return (
    <div className="space-y-2.5 border-b border-line bg-panel2/60 px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        <span className="label text-accent">{C.eclipseSectionTitle}</span>
        <div className="flex gap-1">
          <button
            className="btn btn-sm text-[11px]"
            aria-pressed={showTides}
            onClick={() => toggleOverlay('tides')}
          >
            {C.tideBulgeLabel}
          </button>
          {moonPhaseDeg !== null && (
            <button
              className="btn btn-sm text-[11px]"
              onClick={() => setMoonPhaseDeg(null)}
            >
              {C.autoOrbitBtn}
            </button>
          )}
        </div>
      </div>

      <SliderField
        label={C.moonAngleLabel}
        value={Math.round(deg)}
        min={0}
        max={360}
        step={1}
        unit="°"
        onChange={(v) => {
          setMoonPhaseDeg(v);
        }}
      />

      <div className="grid grid-cols-2 gap-1">
        {MOON_PHASE_PRESETS.map((p) => (
          <button
            key={p.id}
            className="btn btn-sm justify-start px-2 text-left text-[11px]"
            aria-pressed={moonPhaseDeg !== null && Math.round(moonPhaseDeg) === p.phaseDeg}
            onClick={() => {
              setMoonPhaseDeg(p.phaseDeg);
              if (p.phaseDeg === 180) selectCosmos('moon');
              else selectCosmos('earth-moon');
            }}
            title={p.note}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-line bg-panel p-2 text-[11px]">
        <div>
          <span className="text-muted">Fase:</span>{' '}
          <strong className="text-ink">{info.phaseName}</strong> ({info.illuminationPct}%)
        </div>
        <div>
          <span className="text-muted">Pasang:</span>{' '}
          <strong className="text-ink">{info.tideRegimeLabel.split(' (')[0]}</strong> (×{info.tideAmplitudeFactor})
        </div>
        {info.solarEclipse !== 'none' && (
          <div className="col-span-2 rounded border border-amber-400/35 bg-amber-500/15 px-2 py-1 font-semibold text-amber-800 dark:text-amber-300">
            {C.solarEclipseBadge} ({info.solarEclipse === 'total' ? 'Total' : 'Sebagian'}) · Umbra Bulan jatuh di Bumi!
          </div>
        )}
        {info.lunarEclipse !== 'none' && (
          <div className="col-span-2 rounded border border-rose-400/35 bg-rose-500/15 px-2 py-1 font-semibold text-rose-800 dark:text-rose-300">
            {C.lunarEclipseBadge} ({info.lunarEclipse === 'total' ? 'Total' : 'Sebagian'})
          </div>
        )}
      </div>

      {(showTides || moonPhaseDeg !== null) && (
        <p className="text-[11px] leading-snug text-muted">{C.tidalScaleNote}</p>
      )}
    </div>
  );
}

function CosmosListView() {
  const overlays = useEarth((s) => s.overlays);
  const toggleOverlay = useEarth((s) => s.toggleOverlay);
  const orbitPaused = useEarth((s) => s.orbitPaused);
  const setOrbitPaused = useEarth((s) => s.setOrbitPaused);
  const selectCosmos = useEarth((s) => s.selectCosmos);
  const setSolarPanelOpen = useEarth((s) => s.setSolarPanelOpen);
  const selectedCosmosId = useEarth((s) => s.selectedCosmosId);

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-line px-4 py-3">
        <div>
          <h2 className="text-base font-extrabold leading-tight">{C.panelTitle}</h2>
          <p className="mt-0.5 text-xs text-muted">{C.panelSubtitle}</p>
        </div>
        <button
          className="btn btn-sm !w-7 !p-0"
          onClick={() => setSolarPanelOpen(false)}
          aria-label={C.closePanel}
        >
          ✕
        </button>
      </div>

      {/* Scrollable Controls, Eclipse Simulator & Celestial Body Catalog */}
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
        <div className="space-y-2 border-b border-line bg-panel2/50 px-4 py-2.5">
          <div className="flex gap-1.5">
            <button
              className="btn btn-sm flex-1 text-xs"
              aria-pressed={selectedCosmosId === 'panorama'}
              onClick={() => selectCosmos('panorama')}
            >
              {C.panoramaBtn}
            </button>
            <button
              className="btn btn-sm flex-1 text-xs"
              onClick={() => selectCosmos('earth-moon')}
            >
              {C.backEarthBtn}
            </button>
          </div>

          <div className="flex gap-1.5">
            <button
              className="btn btn-sm flex-1 text-xs"
              aria-pressed={overlays.orbitLines}
              onClick={() => toggleOverlay('orbitLines')}
            >
              {C.orbitLinesToggle}
            </button>
            <button
              className="btn btn-sm flex-1 text-xs"
              aria-pressed={orbitPaused}
              onClick={() => setOrbitPaused(!orbitPaused)}
            >
              {orbitPaused ? C.playOrbitBtn : C.pauseOrbitBtn}
            </button>
          </div>

          <p className="text-[11px] leading-snug text-muted">{C.scaleNotice}</p>
        </div>

        <EclipseTideWidget />

        {/* Celestial Body Catalog */}
        <ul className="space-y-1 p-2">
        {celestialBodies.map((b) => (
          <li key={b.id}>
            <button
              onClick={() => selectCosmos(b.id)}
              className={`flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                selectedCosmosId === b.id
                  ? 'border-accent bg-accent-soft'
                  : 'border-transparent hover:border-line hover:bg-panel2'
              }`}
            >
              <CosmosBadge body={b} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold text-ink">{b.name}</span>
                  <span className="shrink-0 font-mono text-[11px] text-muted">
                    {b.id === 'sun'
                      ? '0 AU'
                      : b.id === 'moon'
                        ? '384.400 km'
                        : `${b.distanceSunAu.toLocaleString('id-ID')} AU`}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-muted">
                  <span>{C.categories[b.category]}</span>
                  <span className="shrink-0 tabular-nums">{b.diameterKm.toLocaleString('id-ID')} km</span>
                </div>
              </div>
            </button>
          </li>
        ))}
        </ul>
      </div>
    </div>
  );
}

function CosmosDetailView({ body, compact }: { body: CelestialBody; compact?: boolean }) {
  const [tab, setTab] = useState(0);
  const selectCosmos = useEarth((s) => s.selectCosmos);
  const stepCosmos = useEarth((s) => s.stepCosmos);
  const setSolarPanelOpen = useEarth((s) => s.setSolarPanelOpen);
  const orbitPaused = useEarth((s) => s.orbitPaused);
  const setOrbitPaused = useEarth((s) => s.setOrbitPaused);

  const absRot = Math.abs(body.rotationPeriodHours);
  const rotLabel = `${absRot.toLocaleString('id-ID')} ${C.hours}${body.rotationPeriodHours < 0 ? ` (${C.retrogradeNote})` : ''}`;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex items-start gap-2 border-b border-line px-4 pt-3 pb-2.5">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-1.5">
            <button
              className="btn btn-sm !h-6 !min-h-0 !px-2 text-[11px]"
              onClick={() => selectCosmos('panorama', { fly: false })}
            >
              ← {C.backToSolar}
            </button>
            <span className="rounded border border-line bg-panel2 px-1.5 py-0.5 text-[10px] font-semibold text-muted">
              {C.categories[body.category]}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CosmosBadge body={body} />
            <div>
              <h2 className="text-lg font-extrabold leading-tight text-ink">{body.name}</h2>
              <p className="text-xs text-muted">{body.nameEn}</p>
            </div>
          </div>
        </div>

        <button
          className="btn btn-sm !w-7 !p-0"
          onClick={() => setSolarPanelOpen(false)}
          aria-label={C.closePanel}
        >
          ✕
        </button>
      </div>

      {/* Quick Actions */}
      {!compact && (
        <div className="flex gap-1.5 border-b border-line px-4 py-2">
          <button
            className="btn btn-sm flex-1 text-xs"
            onClick={() => selectCosmos('panorama')}
          >
            {C.panoramaShort}
          </button>
          <button
            className="btn btn-sm flex-1 text-xs"
            onClick={() => setOrbitPaused(!orbitPaused)}
          >
            {orbitPaused ? C.playOrbitBtn : C.pauseOrbitBtn}
          </button>
          <button
            className="btn btn-sm text-xs"
            onClick={() => setSolarPanelOpen(false)}
          >
            {C.backEarthShort}
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex min-h-0 flex-1 flex-col pt-2">
        <Tabs tabs={C.tabs} active={tab} onChange={setTab} label={body.name}>
          {tab === 0 && (
            <div className="grid gap-3">
              <p className="text-sm leading-relaxed">
                <RichText text={body.summary} />
              </p>

              <dl className="divide-y divide-line rounded-lg border border-line bg-panel2/40 px-3 text-xs">
                <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                  <dt className="text-muted">{C.diameter}</dt>
                  <dd className="font-semibold tabular-nums text-ink">{body.diameterKm.toLocaleString('id-ID')} km</dd>
                </div>
                {body.distanceEarthKm !== undefined ? (
                  <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                    <dt className="text-muted">{C.distanceEarth}</dt>
                    <dd className="font-semibold tabular-nums text-ink">{body.distanceEarthKm.toLocaleString('id-ID')} km</dd>
                  </div>
                ) : (
                  <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                    <dt className="text-muted">{C.distanceSun}</dt>
                    <dd className="font-semibold tabular-nums text-ink">
                      {body.distanceSunAu === 0 ? '0 AU (Pusat)' : `${body.distanceSunAu.toLocaleString('id-ID')} AU`}
                    </dd>
                  </div>
                )}
                {body.orbitalPeriodDays > 0 && (
                  <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                    <dt className="text-muted">{C.orbitPeriod}</dt>
                    <dd className="font-semibold tabular-nums text-ink">
                      {body.orbitalPeriodDays.toLocaleString('id-ID')} {C.days}
                    </dd>
                  </div>
                )}
                <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                  <dt className="text-muted">{C.rotationPeriod}</dt>
                  <dd className="font-semibold tabular-nums text-ink">{rotLabel}</dd>
                </div>
                <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                  <dt className="text-muted">{C.temperature}</dt>
                  <dd className="font-semibold text-ink">{body.tempC}</dd>
                </div>
                <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                  <dt className="text-muted">{C.tilt}</dt>
                  <dd className="font-semibold tabular-nums text-ink">{body.axialTiltDeg}°</dd>
                </div>
                <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                  <dt className="text-muted">{C.moons}</dt>
                  <dd className="font-semibold tabular-nums text-ink">{body.moonsCount}</dd>
                </div>
              </dl>

              {body.id === 'earth' && (
                <p className="rounded border-l-2 border-accent bg-panel2 px-3 py-2 text-xs text-muted">
                  {C.earthCenterNote}
                </p>
              )}
            </div>
          )}

          {tab === 1 && (
            <div className="grid gap-3.5">
              <div className="rounded-lg border-l-2 border-accent bg-panel2 px-3 py-2.5">
                <h3 className="label mb-1 text-accent">Perbandingan Interior Planet</h3>
                <p className="text-sm leading-relaxed">
                  <RichText text={body.interiorStructure} />
                </p>
              </div>
              <p className="text-[11px] text-muted">{C.scaleNotice}</p>
            </div>
          )}

          {tab === 2 && (
            <div className="grid gap-4">
              <div>
                <h3 className="label mb-1.5">Fakta Kunci</h3>
                <ul className="grid list-disc gap-2 pl-5 text-sm">
                  {body.insights.map((ins, i) => (
                    <li key={i}>
                      <RichText text={ins} />
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="label mb-1.5">{ui.common.sources}</h3>
                <SourceList sources={body.sources} verified={body.verified} />
              </div>
            </div>
          )}
        </Tabs>
      </div>

      {/* Footer Prev/Next */}
      <div className="flex items-center gap-2 border-t border-line px-4 py-2.5">
        <button className="btn btn-sm flex-1 text-xs" onClick={() => stepCosmos(-1)}>
          ← {C.prevBody}
        </button>
        <button className="btn btn-sm flex-1 text-xs" onClick={() => stepCosmos(1)}>
          {C.nextBody} →
        </button>
      </div>
    </div>
  );
}

export function SolarPanel({ compact }: { compact?: boolean }) {
  const selectedId = useEarth((s) => s.selectedCosmosId);
  const body =
    selectedId && selectedId !== 'panorama' && selectedId !== 'earth-moon'
      ? (celestialBodyById.get(selectedId) ?? null)
      : null;
  return body ? <CosmosDetailView body={body} compact={compact} /> : <CosmosListView />;
}
