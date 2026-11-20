import { useEarth } from '@/store/earth';
import { layerById } from '@/content/layers';

export function PresentationControls() {
  const isPresenting = useEarth((s) => s.presentationMode);
  const setPresenting = useEarth((s) => s.setPresentationMode);
  const selectedId = useEarth((s) => s.selectedId);
  const view = useEarth((s) => s.view);
  const setView = useEarth((s) => s.setView);
  const autoRotate = useEarth((s) => s.autoRotate);
  const stopAutoRotate = useEarth((s) => s.stopAutoRotate);
  const step = useEarth((s) => s.step);

  if (!isPresenting) return null;

  const currentLayer = selectedId ? layerById.get(selectedId) : null;

  const handleExit = () => {
    setPresenting(false);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex flex-col justify-between p-4">
      {/* Top minimal bar */}
      <div className="flex items-center justify-between">
        <div className="card pointer-events-auto flex items-center gap-2.5 px-3 py-1.5 shadow-lg border border-line bg-panel/90 backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-bold text-ink">Mode Presentasi Layar Penuh</span>
          {currentLayer && (
            <span className="text-xs text-muted border-l border-line pl-2">
              Lapisan Aktif: <strong className="text-accent">{currentLayer.name}</strong>
            </span>
          )}
        </div>

        <button
          className="btn btn-sm pointer-events-auto bg-panel shadow-lg font-semibold hover:bg-panel-2"
          onClick={handleExit}
          title="Keluar dari Mode Presentasi (Esc)"
        >
          ✕ Keluar Presentasi
        </button>
      </div>

      {/* Bottom controller */}
      <div className="flex justify-center pb-2">
        <div className="card pointer-events-auto flex items-center gap-2 px-3 py-2 shadow-2xl border border-line bg-panel/95 backdrop-blur-lg">
          <button
            className="btn btn-sm"
            onClick={() => step(-1)}
            title="Lapisan Sebelumnya (Atas)"
          >
            ← Lapisan Atas
          </button>

          <button
            className="btn btn-sm"
            onClick={() => setView(view === 'closed' ? 'wedge' : 'closed')}
          >
            {view === 'closed' ? 'Belah Bumi (Buka)' : 'Tutup Belahan'}
          </button>

          <button
            className="btn btn-sm"
            onClick={() => (autoRotate ? stopAutoRotate() : useEarth.setState({ autoRotate: true }))}
          >
            {autoRotate ? 'Jeda Putaran' : 'Putar Otomatis'}
          </button>

          <button
            className="btn btn-sm"
            onClick={() => step(1)}
            title="Lapisan Berikutnya (Bawah)"
          >
            Lapisan Bawah →
          </button>
        </div>
      </div>
    </div>
  );
}
