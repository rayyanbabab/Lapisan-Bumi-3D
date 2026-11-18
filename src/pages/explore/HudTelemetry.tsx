import { layerById } from '@/content/layers';
import { useEarth } from '@/store/earth';

export function HudTelemetry({ className = '' }: { className?: string }) {
  const selectedId = useEarth((s) => s.selectedId);
  const hoveredId = useEarth((s) => s.hoveredId);
  const activeId = hoveredId ?? selectedId;
  const activeLayer = activeId ? layerById.get(activeId) : null;
  const scaleMode = useEarth((s) => s.scaleMode);
  const view = useEarth((s) => s.view);
  const cutDeg = useEarth((s) => s.cutDeg);
  const grouping = useEarth((s) => s.grouping);

  const viewText =
    view === 'wedge'
      ? `BAJI ${Math.round(cutDeg)}°`
      : view === 'half'
        ? 'IRISAN 180°'
        : view === 'explode'
          ? 'CANGKANG LEPAS'
          : 'BOLA UTUH';

  return (
    <div className={`pointer-events-none z-10 flex flex-col font-mono text-[11px] ${className}`}>
      <div className="hud-card flex flex-col gap-1.5 p-2.5 text-slate-300 w-64 border border-white/10 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-1">
          <span className="flex items-center gap-1.5 text-[9px] font-bold tracking-widest text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            TELEMETRI GEOSAINS
          </span>
          <span className="text-[9px] text-muted tracking-wider">
            {scaleMode === 'true' ? '1:1 METRIK' : 'DITINGGIKAN'}
          </span>
        </div>

        <div className="flex flex-col gap-0.5 pt-0.5">
          <div className="text-[9px] text-muted tracking-wider">TARGET AKTIF</div>
          <div className="flex items-center gap-1.5">
            {activeLayer ? (
              <>
                <span
                  className="h-2 w-2 shrink-0 rounded-full border border-white/20"
                  style={{ background: activeLayer.color }}
                />
                <span className="font-bold text-amber-300 truncate text-[11px]">
                  {activeLayer.name.toUpperCase()}
                </span>
              </>
            ) : (
              <span className="text-muted text-[10px] italic">Arahkan kursor ke globe</span>
            )}
          </div>
          {activeLayer && (
            <div className="text-[9px] text-muted flex items-center justify-between pt-0.5">
              <span>RENTANG:</span>
              <span className="text-slate-200 font-bold">
                {activeLayer.topKm.toLocaleString('id-ID')} → {activeLayer.bottomKm.toLocaleString('id-ID')} KM
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-1 text-[9px]">
          <div>
            <span className="text-muted block text-[8px]">GEOMETRI</span>
            <span className="text-cyan-400 font-bold">{viewText}</span>
          </div>
          <div>
            <span className="text-muted block text-[8px]">KERANGKA</span>
            <span className="text-amber-400 font-bold uppercase">{grouping}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
