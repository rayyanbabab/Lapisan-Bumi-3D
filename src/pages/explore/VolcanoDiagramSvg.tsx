import type { Volcano, VolcanoType } from '@/content/schema';
import { ui } from '@/content/ui';

const V = ui.explore.volcanoes;

/** Compact miniature volcano silhouette SVG icon by morphology type. */
export function VolcanoTypeIcon({ type, className = 'h-4 w-5 shrink-0' }: { type: VolcanoType; className?: string }) {
  if (type === 'stratovolcano') {
    return (
      <svg className={className} viewBox="0 0 24 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
        <path d="M2 18 L9.5 4 L11 5.8 L13 5.8 L14.5 4 L22 18 Z" fill="currentColor" fillOpacity="0.16" />
        <path d="M10.5 5.2 Q12 3.2 13.5 5.2" stroke="#f59e0b" strokeWidth="1.6" />
      </svg>
    );
  }
  if (type === 'shield') {
    return (
      <svg className={className} viewBox="0 0 24 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
        <path d="M1 18 Q6 11 10.2 10 L13.8 10 Q18 11 23 18 Z" fill="currentColor" fillOpacity="0.16" />
        <line x1="10.5" y1="9.8" x2="13.5" y2="9.8" stroke="#f97316" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
      <path d="M2 18 L7 7 L9.5 11.5 L12 9.5 L14.5 11.5 L17 7 L22 18 Z" fill="currentColor" fillOpacity="0.16" />
      <path d="M8.5 10.5 L15.5 10.5" stroke="#38bdf8" strokeWidth="1.6" />
    </svg>
  );
}

/** Custom SVG schematic cross-section depicting the volcano edifice and magma plumbing origin. */
export function VolcanoDiagramSvg({ volcano }: { volcano: Volcano }) {
  const isPlume = volcano.hasMantlePlume && volcano.tectonicSetting === 'hotspot';
  const isRift = volcano.tectonicSetting === 'rift';

  const title = isPlume ? V.diagramPlumeTitle : isRift ? V.diagramRiftTitle : V.diagramSubductionTitle;

  return (
    <figure className="rounded-lg border border-line bg-[#080d18] p-2.5 text-slate-200">
      <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-400">
        <span>{title}</span>
        <span className="font-mono text-amber-400">{isPlume ? '2.891 km (D″)' : `~${volcano.magmaDepthKm} km`}</span>
      </div>

      <svg viewBox="0 0 360 190" className="h-auto w-full rounded bg-[#060a14]" role="img" aria-label={title}>
        <defs>
          <linearGradient id="magmaGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="45%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
          <linearGradient id="crustGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="mantleGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#431407" />
            <stop offset="100%" stopColor="#7c2d12" stopOpacity="0.55" />
          </linearGradient>
        </defs>

        {/* Sky & Subsurface Stratigraphy Background */}
        <rect x="0" y="0" width="360" height="72" fill="#0b1220" />
        {/* Lithosphere / Crust Band */}
        <rect x="0" y="72" width="360" height="32" fill="url(#crustGrad)" />
        {/* Upper & Lower Mantle */}
        <rect x="0" y="104" width="360" height="62" fill="url(#mantleGrad)" />

        {/* Tectonic-specific plumbing beneath crust */}
        {isPlume ? (
          <>
            {/* D'' Core-Mantle Boundary Layer & Outer Core */}
            <rect x="0" y="166" width="360" height="24" fill="#ea580c" opacity="0.88" />
            <line x1="0" y1="166" x2="360" y2="166" stroke="#fde047" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="8" y="181" fill="#fef08a" fontSize="9" fontWeight="700">
              Batas Inti-Mantel (Lapisan D″ · 2.891 km)
            </text>

            {/* Lithosphere drift arrow */}
            <text x="12" y="91" fill="#94a3b8" fontSize="8.5">
              Lempeng bergerak →
            </text>

            {/* Mantle Plume mushroom stalk + head rising from D'' */}
            <path
              d="M 152 166 Q 170 162 173 135 Q 174 114 150 105 C 145 94 215 94 210 105 Q 186 114 187 135 Q 190 162 208 166 Z"
              fill="url(#magmaGrad)"
              opacity="0.95"
            />
            {/* Dike feeding surface volcano */}
            <path d="M 176 96 L 178 52 L 182 52 L 184 96 Z" fill="#f97316" />
          </>
        ) : isRift ? (
          <>
            {/* Upwelling mantle under stretched thin crust */}
            <path d="M 80 166 L 130 120 Q 180 86 230 120 L 280 166 Z" fill="url(#magmaGrad)" opacity="0.82" />
            {/* Extensional faults */}
            <line x1="120" y1="72" x2="145" y2="104" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 2" />
            <line x1="240" y1="72" x2="215" y2="104" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 2" />
            <text x="20" y="91" fill="#94a3b8" fontSize="8.5">
              ← Kerak menipis
            </text>
            <text x="265" y="91" fill="#94a3b8" fontSize="8.5">
              Pemekaran →
            </text>
            <path d="M 176 102 L 178 54 L 182 54 L 184 102 Z" fill="#f97316" />
          </>
        ) : (
          <>
            {/* Oceanic Slab subducting downward from left to bottom right */}
            <polygon points="0,78 95,78 235,166 195,166 80,104 0,104" fill="#1e3a5f" stroke="#38bdf8" strokeWidth="1" />
            {/* Ocean trench water on left */}
            <polygon points="0,67 98,67 84,78 0,78" fill="#0369a1" opacity="0.7" />
            <text x="6" y="63" fill="#7dd3fc" fontSize="8">
              Palung Samudra
            </text>
            <text x="112" y="138" fill="#bae6fd" fontSize="8" transform="rotate(30 112 138)">
              Lempeng Menunjam (~130 km)
            </text>

            {/* Volatile release + Flux melt pocket in Mantle Wedge */}
            <path d="M 172 132 Q 180 115 188 132 Q 180 140 172 132 Z" fill="#fb923c" opacity="0.9" />
            <ellipse cx="180" cy="90" rx="22" ry="9" fill="#ea580c" />
            <path d="M 176 92 L 178 52 L 182 52 L 184 92 Z" fill="#f97316" />
            <text x="215" y="94" fill="#fdba74" fontSize="8">
              Dapur Magma
            </text>
          </>
        )}

        {/* Horizon ground line */}
        <line x1="0" y1="72" x2="360" y2="72" stroke="#475569" strokeWidth="1" />

        {/* Volcano Edifice Geometry */}
        {volcano.volcanoType === 'stratovolcano' && (
          <>
            <path d="M 118 72 Q 155 56 173 34 L 177 37 L 183 37 L 187 34 Q 205 56 242 72 Z" fill="#57534e" stroke="#a8a29e" strokeWidth="0.8" />
            {/* Layered tephra lines */}
            <path d="M 140 66 Q 160 56 175 43" stroke="#78716c" strokeWidth="0.8" fill="none" strokeDasharray="3 2" />
            <path d="M 220 66 Q 200 56 185 43" stroke="#78716c" strokeWidth="0.8" fill="none" strokeDasharray="3 2" />
            {/* Vapor cloud & glow */}
            <ellipse cx="180" cy="36" rx="5" ry="2.2" fill="#f97316" />
            <path d="M 180 33 Q 174 22 184 15 Q 194 10 202 16" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.45" />
          </>
        )}

        {volcano.volcanoType === 'shield' && (
          <>
            <path d="M 90 72 Q 140 50 171 49 L 175 53 L 185 53 L 189 49 Q 220 50 270 72 Z" fill="#3f3f46" stroke="#71717a" strokeWidth="0.8" />
            <ellipse cx="180" cy="52" rx="7" ry="2.5" fill="#fb923c" />
            <path d="M 180 48 Q 183 38 189 33" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.35" />
          </>
        )}

        {volcano.volcanoType === 'caldera' && (
          <>
            <path
              d="M 102 72 Q 128 58 144 48 L 154 62 L 172 62 L 180 55 L 188 62 L 206 62 L 216 48 Q 232 58 258 72 Z"
              fill="#57534e"
              stroke="#a8a29e"
              strokeWidth="0.8"
            />
            <line x1="152" y1="60" x2="208" y2="60" stroke={volcano.activeStatus === 'supervolcano' ? '#38bdf8' : '#f97316'} strokeWidth="2" />
            <text x="180" y="42" textAnchor="middle" fill="#cbd5e1" fontSize="8">
              Kaldera Runtuh + Kubah
            </text>
          </>
        )}

        {/* Elevation Callout */}
        <text x="350" y="18" textAnchor="end" fill="#e2e8f0" fontSize="9.5" fontWeight="700">
          +{volcano.elevationM.toLocaleString('id-ID')} m dpl
        </text>
        <text x="350" y="30" textAnchor="end" fill="#94a3b8" fontSize="8">
          {V.types[volcano.volcanoType]}
        </text>
      </svg>
    </figure>
  );
}
