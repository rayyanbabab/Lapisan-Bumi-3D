import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { mineralSpecimens, rockCycleNodes, scratchTools, specimenById } from '@/content/minerals';
import { ui } from '@/content/ui';
import { SpecimenViewer3D } from '@/scene/minerals/SpecimenViewer3D';
import { SourceList } from '@/ui/SourceList';
import { hasWebGL } from '@/ui/hooks';

const M = ui.mineralLab;

export default function MineralLabPage() {
  const webgl = useMemo(hasWebGL, []);
  const [params, setParams] = useSearchParams();
  const initialId = params.get('spesimen');
  const [selectedId, setSelectedId] = useState<string>(
    initialId && specimenById.has(initialId) ? initialId : 'quartz',
  );
  const [zoomLevel, setZoomLevel] = useState<1 | 10 | 25>(1);
  const [selectedToolId, setSelectedToolId] = useState<string>('steel-nail');
  const [scratchFlash, setScratchFlash] = useState<number>(0);
  const [activeCycleId, setActiveCycleId] = useState<string>('igneous');

  const specimen = specimenById.get(selectedId) ?? mineralSpecimens[0];
  const tool = scratchTools.find((t) => t.id === selectedToolId) ?? scratchTools[0];

  const handleSelectSpecimen = (id: string) => {
    setSelectedId(id);
    setScratchFlash(0);
    setParams({ spesimen: id }, { replace: true });
  };

  const handleRunScratch = (toolId: string) => {
    setSelectedToolId(toolId);
    setScratchFlash(performance.now());
  };

  const diff = tool.mohs - specimen.mohsHardness;
  const scratchOutcome =
    Math.abs(diff) < 0.05
      ? { kind: 'equal', text: M.resultEqual, cls: 'border-amber-400/40 bg-amber-500/15 text-amber-800 dark:text-amber-300' }
      : diff > 0
        ? { kind: 'scratched', text: M.resultScratched, cls: 'border-rose-400/40 bg-rose-500/15 text-rose-800 dark:text-rose-300' }
        : { kind: 'resists', text: M.resultResists, cls: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300' };

  const activeCycleNode = rockCycleNodes.find((n) => n.id === activeCycleId) ?? rockCycleNodes[1];

  return (
    <div className="scroll-thin flex h-full flex-col overflow-y-auto bg-bg text-ink">
      {/* Header */}
      <div className="border-b border-line bg-panel px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="page-title">{M.title}</h1>
            <p className="mt-1 max-w-3xl text-sm text-muted">{M.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-accent/40 bg-accent/15 px-3 py-1.5 text-sm font-extrabold tabular-nums text-accent">
              Skala Mohs: {specimen.mohsHardness.toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>

      {/* Main 3-Column Geology Lab Grid */}
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-4 p-4 sm:p-6 lg:grid-cols-[17rem_1.2fr_1fr]">
        {/* Left: Specimen Collection (Mohs 1-10 + Rocks) */}
        <aside className="card flex max-h-[680px] flex-col overflow-hidden">
          <div className="border-b border-line px-3.5 py-2.5">
            <h2 className="label text-muted">{M.specimenListTitle}</h2>
          </div>
          <ul className="scroll-thin min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
            {mineralSpecimens.map((s) => {
              const active = s.id === specimen.id;
              return (
                <li key={s.id}>
                  <button
                    onClick={() => handleSelectSpecimen(s.id)}
                    aria-pressed={active}
                    className={`flex min-h-11 sm:min-h-9 w-full items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'border-accent/60 bg-panel2 font-bold text-ink'
                        : 'border-transparent hover:bg-panel2'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/25"
                        style={{ background: s.color }}
                      />
                      <span className="truncate">{s.name}</span>
                    </span>
                    <span className="shrink-0 rounded bg-bg px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-muted">
                      M {s.mohsHardness}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Center: 3D Rotating Specimen + Virtual Hand Lens & Mineral Properties */}
        <div className="flex flex-col gap-4">
          <div className="card relative h-[360px] overflow-hidden bg-[#090d16]">
            {webgl ? (
              <Suspense fallback={<div className="grid h-full place-items-center text-sm text-slate-400">{ui.common.loading}</div>}>
                <SpecimenViewer3D specimen={specimen} zoomLevel={zoomLevel} scratchFlash={scratchFlash} />
              </Suspense>
            ) : (
              <div className="grid h-full place-items-center p-6 text-center text-sm text-muted">
                {ui.explore.noWebgl}
              </div>
            )}

            {/* Virtual Hand Lens Loupe Reticle Overlay when zoomed 10x or 25x */}
            {zoomLevel > 1 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="relative h-56 w-56 rounded-full border-2 border-amber-300/70 shadow-[0_0_0_9999px_rgba(3,5,12,0.52)]">
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 rounded border border-amber-400/50 bg-slate-950/90 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                    Hand Lens {zoomLevel}×
                  </span>
                </div>
              </div>
            )}

            {/* Bottom Loupe Controls Bar */}
            <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-panel/90 px-3 py-2 backdrop-blur">
              <span className="text-xs font-semibold text-ink">{M.magnifierTitle}</span>
              <div className="flex gap-1">
                {([1, 10, 25] as const).map((z) => (
                  <button
                    key={z}
                    className="btn btn-sm text-xs"
                    aria-pressed={zoomLevel === z}
                    onClick={() => setZoomLevel(z)}
                  >
                    {z}×
                  </button>
                ))}
              </div>
            </div>
          </div>

          {zoomLevel > 1 && (
            <div className="card border-accent/45 bg-accent-soft px-3.5 py-2.5 text-xs leading-relaxed">
              <strong className="text-accent">Pengamatan Mikro ({zoomLevel}×): </strong>
              {specimen.microDetailNote}
            </div>
          )}

          {/* Mineral Identification Table */}
          <div className="card space-y-3 p-4">
            <div>
              <h2 className="text-lg font-extrabold">{specimen.name}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">{specimen.summary}</p>
            </div>

            <dl className="divide-y divide-line rounded-lg border border-line bg-panel2/60 px-3 text-xs">
              <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                <dt className="text-muted">{M.formula}</dt>
                <dd className="font-mono font-semibold text-ink">{specimen.formula}</dd>
              </div>
              <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                <dt className="text-muted">{M.mohs}</dt>
                <dd className="font-semibold tabular-nums text-ink">{specimen.mohsHardness} / 10</dd>
              </div>
              <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                <dt className="text-muted">{M.luster}</dt>
                <dd className="font-semibold text-ink">{specimen.luster}</dd>
              </div>
              <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                <dt className="text-muted">{M.streak}</dt>
                <dd className="font-semibold text-ink">{specimen.streak}</dd>
              </div>
              <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                <dt className="text-muted">{M.cleavage}</dt>
                <dd className="font-semibold text-ink">{specimen.cleavage}</dd>
              </div>
              <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2">
                <dt className="text-muted">{M.indonesiaNote}</dt>
                <dd className="font-semibold text-ink">{specimen.indonesiaExample}</dd>
              </div>
            </dl>

            <div>
              <h3 className="label mb-1">{ui.common.sources}</h3>
              <SourceList sources={specimen.sources} verified={specimen.verified} />
            </div>
          </div>
        </div>

        {/* Right: Mohs Scratch Simulator + Interactive Rock Cycle Diagram */}
        <div className="flex flex-col gap-4">
          {/* Mohs Hardness Scratch Test Lab */}
          <section className="card space-y-3 p-4">
            <div>
              <h2 className="text-base font-extrabold">{M.scratchLabTitle}</h2>
              <p className="mt-0.5 text-xs text-muted">{M.selectToolPrompt}</p>
            </div>

            <div className="space-y-1.5">
              {scratchTools.map((t) => {
                const activeTool = selectedToolId === t.id;
                return (
                  <button
                    key={t.id}
                    className={`flex min-h-11 sm:min-h-0 w-full items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                      activeTool
                        ? 'border-accent bg-panel2 ring-1 ring-accent/35'
                        : 'border-line bg-panel2/50 hover:bg-panel2'
                    }`}
                    aria-pressed={activeTool}
                    onClick={() => handleRunScratch(t.id)}
                  >
                    <div>
                      <div className="font-bold text-ink">{t.name}</div>
                      <div className="text-[11px] text-muted">{t.hint}</div>
                    </div>
                    <span className="shrink-0 rounded bg-bg px-2 py-0.5 text-[11px] font-bold tabular-nums text-accent">
                      Mohs {t.mohs}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className={`rounded-md border p-3 text-xs leading-relaxed ${scratchOutcome.cls}`}>
              <div className="font-extrabold">
                {tool.name} ({tool.mohs}) vs {specimen.name} ({specimen.mohsHardness})
              </div>
              <p className="mt-1 font-medium">{scratchOutcome.text}</p>
            </div>
          </section>

          {/* Interactive Rock Cycle SVG Diagram */}
          <section className="card space-y-3 p-4">
            <h2 className="text-base font-extrabold">{M.rockCycleTitle}</h2>

            <svg viewBox="0 0 320 210" className="w-full rounded-lg border border-line bg-[#090d16]">
              {/* Connecting cycle arrows */}
              <path d="M160 44 C225 44 252 68 252 102" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
              <path d="M252 128 C252 162 215 178 175 178" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
              <path d="M145 178 C95 178 68 158 68 128" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
              <path d="M68 102 C68 68 105 44 145 44" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />

              {[
                { id: 'magma', x: 160, y: 34, label: 'Magma', col: '#ea580c', spec: 'olivine' },
                { id: 'igneous', x: 252, y: 112, label: 'Batuan Beku', col: '#64748b', spec: 'andesite' },
                { id: 'sedimentary', x: 160, y: 178, label: 'Batuan Sedimen', col: '#eab308', spec: 'calcite' },
                { id: 'metamorphic', x: 68, y: 112, label: 'Batuan Metamorf', col: '#8b5cf6', spec: 'talc' },
              ].map((node) => {
                const isSel = activeCycleId === node.id;
                return (
                  <g
                    key={node.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSel}
                    aria-label={node.label}
                    className="cursor-pointer"
                    onClick={() => {
                      setActiveCycleId(node.id);
                      handleSelectSpecimen(node.spec);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveCycleId(node.id);
                        handleSelectSpecimen(node.spec);
                      }
                    }}
                  >
                    <rect
                      x={node.x - 54}
                      y={node.y - 18}
                      width="108"
                      height="36"
                      rx="7"
                      fill={isSel ? node.col : '#141c2f'}
                      fillOpacity={isSel ? 0.35 : 0.95}
                      stroke={isSel ? '#fbbf24' : node.col}
                      strokeWidth={isSel ? 2 : 1.3}
                    />
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="11"
                      fontWeight="700"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="rounded-md border border-line bg-panel2/70 p-3 text-xs">
              <div className="font-bold text-accent">{activeCycleNode.name} · {activeCycleNode.realm}</div>
              <p className="mt-1 leading-relaxed text-muted">{activeCycleNode.desc}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
