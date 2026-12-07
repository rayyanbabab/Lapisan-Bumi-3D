import { useState } from 'react';
import { boreholeData } from '@/content/borehole';
import { useEscape } from '@/ui/hooks';

export function BoreholeModal({ onClose }: { onClose: () => void }) {
  useEscape(onClose);
  const [zoom, setZoom] = useState(1);
  const [activeTab, setActiveTab] = useState<'compare' | 'limits' | 'seismology'>('compare');

  const D = boreholeData;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="card max-h-[92vh] w-[min(96vw,56rem)] flex flex-col overflow-hidden shadow-2xl border border-line bg-panel">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-accent/35 bg-accent-soft px-2 py-0.5 text-xs font-bold text-accent">Eksplorasi Kedalaman</span>
              <h2 className="text-lg font-bold text-ink">{D.title}</h2>
            </div>
            <p className="text-xs text-muted mt-0.5">{D.subtitle}</p>
          </div>
          <button className="btn btn-sm !px-2.5" onClick={onClose} aria-label="Tutup">
            ✕
          </button>
        </div>

        {/* Tab navigation */}
        <div className="flex flex-wrap border-b border-line px-5 pt-2 gap-2 text-xs font-semibold">
          <button
            className={`min-h-11 sm:min-h-0 border-b-2 pb-2 px-1.5 transition-colors ${
              activeTab === 'compare' ? 'border-accent text-accent font-bold' : 'border-transparent text-muted hover:text-ink'
            }`}
            onClick={() => setActiveTab('compare')}
          >
            Diagram Skala Nyata
          </button>
          <button
            className={`min-h-11 sm:min-h-0 border-b-2 pb-2 px-1.5 transition-colors ${
              activeTab === 'limits' ? 'border-accent text-accent font-bold' : 'border-transparent text-muted hover:text-ink'
            }`}
            onClick={() => setActiveTab('limits')}
          >
            Mengapa Pengeboran Terhenti?
          </button>
          <button
            className={`border-b-2 pb-2 px-1 transition-colors ${
              activeTab === 'seismology' ? 'border-accent text-accent font-bold' : 'border-transparent text-muted hover:text-ink'
            }`}
            onClick={() => setActiveTab('seismology')}
          >
            Bagaimana Kita Mengetahui Lebih Dalam?
          </button>
        </div>

        {/* Content body */}
        <div className="overflow-y-auto p-5 scroll-thin flex-1 space-y-5">
          {activeTab === 'compare' && (
            <>
              {/* Highlight Gauge */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-lg border border-line bg-panel2 p-3 text-center">
                  <div className="text-2xl font-black text-amber-600 dark:text-amber-400">12.262 m</div>
                  <div className="text-xs font-medium text-ink mt-0.5">Kola Superdeep Borehole (SG-3)</div>
                  <div className="text-[11px] text-muted">Rekor pengeboran vertikal terdalam</div>
                </div>
                <div className="rounded-lg border border-line bg-panel2 p-3 text-center">
                  <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">0,192%</div>
                  <div className="text-xs font-medium text-ink mt-0.5">Penetrasi Jari-jari Bumi</div>
                  <div className="text-[11px] text-muted">12,26 km dari total 6.371 km</div>
                </div>
                <div className="rounded-lg border border-line bg-panel2 p-3 text-center">
                  <div className="text-2xl font-black text-sky-600 dark:text-sky-400">~35%</div>
                  <div className="text-xs font-medium text-ink mt-0.5">Ketebalan Kerak Benua</div>
                  <div className="text-[11px] text-muted">Bahkan belum menyentuh mantel atas!</div>
                </div>
              </div>

              {/* Zoomable Comparison Bar */}
              <div className="rounded-lg border border-line bg-panel2 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted">Skala Penampang Vertikal</span>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-muted">Perbesaran:</span>
                    <button
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${zoom === 1 ? 'bg-accent text-accent-ink font-bold' : 'bg-panel text-muted'}`}
                      onClick={() => setZoom(1)}
                    >
                      1× (Bumi Total)
                    </button>
                    <button
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${zoom === 10 ? 'bg-accent text-accent-ink font-bold' : 'bg-panel text-muted'}`}
                      onClick={() => setZoom(10)}
                    >
                      10× (Kerak & Mantel)
                    </button>
                    <button
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${zoom === 50 ? 'bg-accent text-accent-ink font-bold' : 'bg-panel text-muted'}`}
                      onClick={() => setZoom(50)}
                    >
                      50× (Kerak Saja)
                    </button>
                  </div>
                </div>

                {/* Graphical Scale Track */}
                <div className="relative h-28 w-full rounded bg-[#070b14] p-2 overflow-hidden border border-line flex flex-col justify-between">
                  {/* Top axis: Surface */}
                  <div className="relative w-full border-b border-white/20 pb-1 flex justify-between text-[10px] text-slate-400">
                    <span>Muka Laut (0 km)</span>
                    <span>Everest (+8,85 km)</span>
                  </div>

                  {/* Relative bars */}
                  <div className="relative h-14 w-full flex items-center">
                    {/* Kola indicator */}
                    <div
                      className="absolute top-0 bottom-0 flex flex-col items-center"
                      style={{ left: `${Math.min(95, 8 + 12.26 * (zoom * 0.45))}%` }}
                    >
                      <span className="h-full w-0.5 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                      <span className="text-[10px] font-bold text-amber-300 whitespace-nowrap mt-0.5">Kola: 12,26 km</span>
                    </div>

                    {/* Mariana indicator */}
                    <div
                      className="absolute top-0 bottom-0 flex flex-col items-center"
                      style={{ left: `${Math.min(95, 8 + 10.99 * (zoom * 0.45))}%` }}
                    >
                      <span className="h-full w-0.5 bg-cyan-400" />
                      <span className="text-[10px] text-cyan-300 whitespace-nowrap -mt-4">Mariana: 11 km</span>
                    </div>

                    {/* Moho boundary */}
                    <div
                      className="absolute top-0 bottom-0 flex flex-col items-center"
                      style={{ left: `${Math.min(95, 8 + 35 * (zoom * 0.45))}%` }}
                    >
                      <span className="h-full w-0.5 border-r border-dashed border-slate-300" />
                      <span className="text-[10px] text-slate-300 whitespace-nowrap mt-0.5">Dasar Kerak (35 km)</span>
                    </div>
                  </div>

                  {/* Bottom context notice */}
                  <div className="text-[10px] text-slate-400 text-right">
                    {zoom === 1 ? 'Pada skala 1:1 seluruh Bumi, lubang Kola tidak lebih tebal dari satu helai rambut!' : 'Perbesaran ditingkatkan agar kedalaman lubang bor dapat dilihat.'}
                  </div>
                </div>
              </div>

              {/* Comparison list table */}
              <div className="rounded-lg border border-line overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-panel2 text-muted border-b border-line font-semibold">
                    <tr>
                      <th className="px-3 py-2">Nama Landmark</th>
                      <th className="px-3 py-2">Nilai</th>
                      <th className="px-3 py-2">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {D.comparisonList.map((item) => (
                      <tr key={item.id} className="hover:bg-panel2">
                        <td className="px-3 py-2 font-semibold flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                          {item.name}
                        </td>
                        <td className="px-3 py-2 font-mono">
                          {item.valKm > 0 ? `+${item.valKm}` : item.valKm} km
                        </td>
                        <td className="px-3 py-2 text-muted">{item.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === 'limits' && (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-ink">
                Proyek pengeboran <strong>Kola Superdeep Borehole</strong> dimulai pada tahun 1970 oleh Uni Soviet dengan target menembus kedalaman 15.000 meter. Namun pada tahun 1989 di kedalaman 12.262 meter, pengeboran terpaksa dihentikan permanen karena batas fisika material:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {D.analogies.map((a, i) => (
                  <div key={i} className="card p-3.5 space-y-1.5 border border-line bg-panel2">
                    <h3 className="font-bold text-sm text-accent">{a.title}</h3>
                    <p className="text-xs leading-relaxed text-muted">{a.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'seismology' && (
            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-ink">
                Jika manusia baru mengebor sedalam 12 km (hanya 0,2% Bumi), bagaimana para ilmuwan bisa tahu pasti bahwa Bumi memiliki mantel peridotit, inti luar besi cair, dan inti dalam padat?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {D.howWeKnowDeeper.map((h, i) => (
                  <div key={i} className="rounded-lg border border-line bg-panel2 p-3 space-y-1">
                    <h4 className="font-bold text-xs text-ink flex items-center gap-1.5">
                      <span className="rounded bg-sky-500/20 text-sky-700 dark:text-sky-400 px-1.5 py-0.5 text-[10px] font-black">{i + 1}</span>
                      {h.title}
                    </h4>
                    <p className="text-xs text-muted leading-relaxed">{h.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-line px-5 py-3 flex items-center justify-between text-xs text-muted bg-panel2">
          <span>Sumber: Kola Scientific Drilling Project (ICDP) & USGS</span>
          <button className="btn btn-sm btn-primary" onClick={onClose}>
            Kembali ke Globe 3D
          </button>
        </div>
      </div>
    </div>
  );
}
