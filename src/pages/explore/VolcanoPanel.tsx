import { useMemo, useState } from 'react';
import { volcanoes, volcanoById, veiScaleInfo } from '@/content/volcanoes';
import type { Continent, Volcano } from '@/content/schema';
import { ui } from '@/content/ui';
import { useEarth } from '@/store/earth';
import { Tabs } from '@/ui/Tabs';
import { RichText } from '@/ui/RichText';
import { SourceList } from '@/ui/SourceList';
import { VolcanoDiagramSvg, VolcanoTypeIcon } from './VolcanoDiagramSvg';

const V = ui.explore.volcanoes;

const CONTINENT_FILTERS: readonly (Continent | 'all')[] = [
  'all',
  'asia',
  'oceania',
  'north-america',
  'south-america',
  'europe',
  'africa',
  'antarctica',
];

function veiBadgeClass(vei: number | null): string {
  if (vei === null) return 'bg-panel2 text-muted border-line';
  if (vei >= 7) return 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/40';
  if (vei >= 5) return 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40';
  if (vei >= 3) return 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30';
  return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
}

function VolcanoListView() {
  const [continent, setContinent] = useState<Continent | 'all'>('all');
  const [plumeOnly, setPlumeOnly] = useState(false);

  const overlays = useEarth((s) => s.overlays);
  const toggleOverlay = useEarth((s) => s.toggleOverlay);
  const xrayMantle = useEarth((s) => s.xrayMantle);
  const setXrayMantle = useEarth((s) => s.setXrayMantle);
  const selectVolcano = useEarth((s) => s.selectVolcano);
  const setVolcanoPanelOpen = useEarth((s) => s.setVolcanoPanelOpen);

  const filtered = useMemo(() => {
    return volcanoes.filter((v) => {
      if (continent !== 'all' && v.continent !== continent) return false;
      if (plumeOnly && !v.hasMantlePlume) return false;
      return true;
    });
  }, [continent, plumeOnly]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-line px-4 py-3">
        <div>
          <h2 className="text-base font-extrabold leading-tight">{V.panelTitle}</h2>
          <p className="mt-0.5 text-xs text-muted">{V.panelSubtitle}</p>
        </div>
        <button
          className="btn btn-sm !px-2.5"
          onClick={() => setVolcanoPanelOpen(false)}
          aria-label={V.closePanel}
        >
          ✕
        </button>
      </div>

      {/* 3D & Plume Controls */}
      <div className="space-y-2 border-b border-line bg-panel2/50 px-4 py-2.5">
        <div className="flex flex-wrap gap-1.5">
          <button
            className="btn btn-sm flex-1 text-xs"
            aria-pressed={overlays.volcanoes}
            onClick={() => toggleOverlay('volcanoes')}
          >
            {V.toggleLayer3d}
          </button>
          <button
            className="btn btn-sm flex-1 text-xs"
            aria-pressed={overlays.mantlePlumes}
            onClick={() => toggleOverlay('mantlePlumes')}
          >
            {V.togglePlumes}
          </button>
        </div>

        <button
          className="btn btn-sm w-full justify-between text-xs"
          aria-pressed={xrayMantle}
          onClick={() => setXrayMantle(!xrayMantle)}
        >
          <span>{V.toggleXray}</span>
          <span className="font-mono text-[10px] uppercase">{xrayMantle ? 'AKTIF' : 'NONAKTIF'}</span>
        </button>

        <p className="text-[11px] leading-snug text-muted">
          {V.legendPlume}. {V.legendSubduction}.
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-2 border-b border-line px-3 py-2">
        <div className="scroll-thin flex gap-1 overflow-x-auto pb-1">
          {CONTINENT_FILTERS.map((c) => (
            <button
              key={c}
              onClick={() => setContinent(c)}
              className={`min-h-11 sm:min-h-7 shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                continent === c ? 'bg-accent text-accent-ink font-semibold' : 'bg-panel2 text-muted hover:text-ink'
              }`}
            >
              {V.continents[c]}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs">
          <label className="flex cursor-pointer items-center gap-1.5 font-medium text-ink">
            <input
              type="checkbox"
              checked={plumeOnly}
              onChange={(e) => setPlumeOnly(e.target.checked)}
              className="accent-amber-500"
            />
            {V.hotspotOnly}
          </label>
          <span className="text-muted tabular-nums">{filtered.length} gunung</span>
        </div>
      </div>

      {/* Volcano List */}
      <ul className="scroll-thin min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
        {filtered.map((v) => (
          <li key={v.id}>
            <button
              onClick={() => selectVolcano(v.id)}
              className="flex w-full items-center gap-2.5 rounded-lg border border-transparent px-2.5 py-2 text-left transition-colors hover:border-line hover:bg-panel2"
            >
              <VolcanoTypeIcon type={v.volcanoType} className="h-5 w-6 shrink-0 text-accent" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold text-ink">{v.name}</span>
                  <span className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold ${veiBadgeClass(v.veiMax)}`}>
                    {v.veiMax !== null ? `VEI ${v.veiMax}` : 'Dormant'}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-muted">
                  <span className="truncate">{v.region}</span>
                  <span className="shrink-0 font-mono text-[11px]">
                    {v.hasMantlePlume ? 'Plume D″' : 'Subduksi'}
                  </span>
                </div>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function VolcanoDetailView({ volcano, compact }: { volcano: Volcano; compact?: boolean }) {
  const [tab, setTab] = useState(0);
  const xrayMantle = useEarth((s) => s.xrayMantle);
  const setXrayMantle = useEarth((s) => s.setXrayMantle);
  const selectVolcano = useEarth((s) => s.selectVolcano);
  const stepVolcano = useEarth((s) => s.stepVolcano);
  const view = useEarth((s) => s.view);
  const setView = useEarth((s) => s.setView);
  const setVolcanoPanelOpen = useEarth((s) => s.setVolcanoPanelOpen);

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex items-start gap-2 border-b border-line px-4 pt-3 pb-2.5">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-1.5">
            <button
              className="btn btn-sm sm:h-7 !px-2 text-[11px]"
              onClick={() => selectVolcano(null)}
            >
              {V.backToList}
            </button>
            <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${veiBadgeClass(volcano.veiMax)}`}>
              {volcano.veiMax !== null ? `VEI ${volcano.veiMax}` : V.statuses[volcano.activeStatus]}
            </span>
          </div>
          <h2 className="text-lg font-extrabold leading-tight text-ink">{volcano.name}</h2>
          <p className="text-xs text-muted">
            {volcano.region} · {volcano.lat.toFixed(2)}°, {volcano.lon.toFixed(2)}°
          </p>
        </div>

        <button
          className="btn btn-sm !px-2.5"
          onClick={() => setVolcanoPanelOpen(false)}
          aria-label={V.closePanel}
        >
          ✕
        </button>
      </div>

      {/* Key Specs Bar */}
      {!compact && (
        <div className="grid grid-cols-3 gap-1.5 border-b border-line bg-panel2/40 px-4 py-2 text-xs">
          <div>
            <span className="block text-[10px] text-muted">{V.elevation}</span>
            <span className="font-bold tabular-nums text-ink">{volcano.elevationM.toLocaleString('id-ID')} m</span>
          </div>
          <div>
            <span className="block text-[10px] text-muted">Morfologi</span>
            <span className="font-semibold text-ink">{V.types[volcano.volcanoType].split(' ')[0]}</span>
          </div>
          <div>
            <span className="block text-[10px] text-muted">{V.magmaSourceDepth}</span>
            <span className="font-bold text-accent">
              {volcano.hasMantlePlume ? 'D″ (2.891 km)' : `~${volcano.magmaDepthKm} km`}
            </span>
          </div>
        </div>
      )}

      {/* Interactive Magma & Camera Quick Actions */}
      <div className="flex gap-1.5 border-b border-line px-4 py-2">
        <button
          className="btn btn-sm flex-1 text-xs"
          aria-pressed={xrayMantle}
          onClick={() => setXrayMantle(!xrayMantle)}
        >
          {xrayMantle ? V.plumeHideXrayBtn : V.plumeHighlightBtn}
        </button>
        <button
          className="btn btn-sm text-xs"
          aria-pressed={view !== 'closed'}
          onClick={() => setView(view === 'closed' ? 'wedge' : 'closed')}
        >
          {view === 'closed' ? V.cutViewBtn : 'Tutup Belahan'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex min-h-0 flex-1 flex-col pt-2">
        <Tabs tabs={V.tabs} active={tab} onChange={setTab} label={volcano.name}>
          {tab === 0 && (
            <div className="grid gap-3">
              <VolcanoDiagramSvg volcano={volcano} />
              <p className="text-sm leading-relaxed">
                <RichText text={volcano.summary} />
              </p>
              <dl className="divide-y divide-line rounded-lg border border-line bg-panel2/40 px-3 text-xs">
                <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                  <dt className="text-muted">Tatanan Tektonik</dt>
                  <dd className="font-semibold text-ink">{V.settings[volcano.tectonicSetting]}</dd>
                </div>
                <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                  <dt className="text-muted">{V.magmaComposition}</dt>
                  <dd className="font-semibold text-ink">{volcano.magmaComposition}</dd>
                </div>
                <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                  <dt className="text-muted">{V.notableEruption}</dt>
                  <dd className="font-semibold text-ink">{volcano.notableEruptionYear}</dd>
                </div>
              </dl>
            </div>
          )}

          {tab === 1 && (
            <div className="grid gap-3.5">
              <div>
                <h3 className="label mb-1">Profil Geologi</h3>
                <p className="text-sm leading-relaxed">
                  <RichText text={volcano.geologicalProfile} />
                </p>
              </div>

              <div className="rounded-lg border-l-2 border-accent bg-panel2 px-3 py-2.5">
                <h3 className="label mb-1 text-accent">Asal Magma & Jalur Plume</h3>
                <p className="text-sm leading-relaxed">
                  <RichText text={volcano.plumeOrSlabNote} />
                </p>
              </div>

              <div>
                <h3 className="label mb-1.5">Fakta Kunci & Insight</h3>
                <ul className="grid list-disc gap-2 pl-5 text-sm">
                  {volcano.insights.map((ins, i) => (
                    <li key={i}>
                      <RichText text={ins} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tab === 2 && (
            <div className="grid gap-4">
              <div>
                <h3 className="label mb-2">{V.veiScaleTitle}</h3>
                <div className="grid gap-1 text-xs">
                  {veiScaleInfo.map((row) => {
                    const active = volcano.veiMax === row.vei;
                    return (
                      <div
                        key={row.vei}
                        className={`flex items-center justify-between gap-2 rounded border px-2.5 py-1.5 ${
                          active ? 'border-accent bg-accent-soft text-ink font-semibold' : 'border-line/60 bg-panel2/30 text-muted'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-mono font-bold text-ink">VEI {row.vei}</span> · {row.label}
                          <div className="truncate text-[10px] opacity-80">{row.example}</div>
                        </div>
                        <span className="shrink-0 font-mono text-[10px]">{row.ejectaVolume}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="label mb-1.5">{ui.common.sources}</h3>
                <SourceList sources={volcano.sources} verified={volcano.verified} />
              </div>
            </div>
          )}
        </Tabs>
      </div>

      {/* Footer Prev/Next */}
      <div className="flex items-center gap-2 border-t border-line px-4 py-2.5">
        <button className="btn btn-sm flex-1 text-xs" onClick={() => stepVolcano(-1)}>
          ← {V.prevVolcano}
        </button>
        <button className="btn btn-sm flex-1 text-xs" onClick={() => stepVolcano(1)}>
          {V.nextVolcano} →
        </button>
      </div>
    </div>
  );
}

export function VolcanoPanel({ compact }: { compact?: boolean }) {
  const selectedId = useEarth((s) => s.selectedVolcanoId);
  const volcano = selectedId ? (volcanoById.get(selectedId) ?? null) : null;

  return volcano ? <VolcanoDetailView volcano={volcano} compact={compact} /> : <VolcanoListView />;
}
