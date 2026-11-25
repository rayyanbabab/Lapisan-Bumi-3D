import { displayRadius, type ScaleMode } from '../profile/scale';
import { degToRad } from '../units';

export type SeismicWaveType = 'P' | 'S' | 'PKP' | 'PKIKP';

export type SeismicRayPath = {
  id: string;
  wave: SeismicWaveType;
  /** Signed angular offset from epicenter in degrees (-180..+180). */
  deltaSignedDeg: number;
  /** Polyline points `[x, y]` in unit-Earth cross-section coordinates (`rSurface = 1.0`). */
  points: [number, number][];
};

export type EpicenterPreset = {
  id: string;
  label: string;
  angleDeg: number;
  note: string;
};

export const EPICENTER_PRESETS: EpicenterPreset[] = [
  {
    id: 'north-pole',
    label: 'Kutub Atas (0°)',
    angleDeg: 0,
    note: 'Orientasi klasik buku teks seismologi untuk melihat zona bayangan S (104°–180°) secara simetris.',
  },
  {
    id: 'aceh-2004',
    label: 'Subduksi Aceh (+35°)',
    angleDeg: 35,
    note: 'Megathrust Sumatra–Andaman 2004 (M9.1) mengirimkan gelombang P & S ke stasiun di seluruh dunia.',
  },
  {
    id: 'cianjur-2022',
    label: 'Sesar Jawa Barat (+90°)',
    angleDeg: 90,
    note: 'Episentrum di sisi ekuator penampang memancarkan gelombang P ke belahan barat melalui inti.',
  },
  {
    id: 'valdivia-1960',
    label: 'Palung Chili (+235°)',
    angleDeg: 235,
    note: 'Gempa terbesar tercatat (M9.5, 1960); stasiun di Asia Timur berada di sekitar batas zona bayangan P/S.',
  },
];

export const STATION_ANGLES = [
  { id: 'st-30', deltaDeg: 30, label: 'Stasiun A (30° · Zona Langsung P + S)' },
  { id: 'st-75', deltaDeg: 75, label: 'Stasiun B (75° · Mantel Dalam P + S)' },
  { id: 'st-120', deltaDeg: 120, label: 'Stasiun C (120° · Zona Bayangan P & S!)' },
  { id: 'st-165', deltaDeg: 165, label: 'Stasiun D (165° · P Inti PKIKP · S Hilang)' },
] as const;

export type StationAnalysis = {
  deltaDeg: number;
  hasP: boolean;
  hasS: boolean;
  hasPKIKP: boolean;
  shadowStatus: 'direct' | 'both-shadow' | 's-shadow-pkp';
  shadowLabel: string;
  pArrivalSec: number | null;
  sArrivalSec: number | null;
  pPhaseName: string;
};

/** Normalize signed angular distance in degrees into [0, 180]. */
export function angularSeparationDeg(aDeg: number, bDeg: number): number {
  const diff = Math.abs((((aDeg - bDeg) % 360) + 360) % 360);
  return diff > 180 ? 360 - diff : diff;
}

/** Convert clock angle (0 deg = top +Y, 90 deg = right +X) to XY cross-section point. */
export function polarToCrossSectionXY(angleDeg: number, radius = 1): [number, number] {
  const rad = degToRad(angleDeg);
  return [Math.sin(rad) * radius, Math.cos(rad) * radius];
}

/**
 * Generates curved seismic ray paths originating at `sourceDeg` inside the Earth cross-section,
 * respecting Gutenberg CMB (-2891 km) where liquid outer core blocks S-waves and refracts P-waves.
 */
export function computeSeismicRays(sourceDeg: number, scaleMode: ScaleMode): SeismicRayPath[] {
  const rCMB = displayRadius(-2891, scaleMode);
  const rICB = displayRadius(-5150, scaleMode);
  const rays: SeismicRayPath[] = [];

  const sampleArc = (
    startDeg: number,
    endDeg: number,
    rPeak: number,
    steps: number,
  ): [number, number][] => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = startDeg + (endDeg - startDeg) * t;
      // Smooth symmetric depth dive in mantle (bottoms at rPeak at midpoint t=0.5)
      const dive = Math.sin(Math.PI * t);
      const r = 1 - (1 - rPeak) * Math.pow(dive, 0.85);
      pts.push(polarToCrossSectionXY(a, r));
    }
    return pts;
  };

  // 1) Mantle direct P & S waves on both sides (+/- 24, 48, 72, 96 deg; all within < 104 deg CMB graze)
  const mantleDeltas = [24, 48, 72, 96];
  for (const sign of [-1, 1] as const) {
    for (const d of mantleDeltas) {
      const deltaSigned = sign * d;
      const endDeg = sourceDeg + deltaSigned;
      // Deeper turning point for larger delta, bounded strictly outside rCMB
      const frac = d / 104;
      const rBottom = Math.max(rCMB + 0.035, 1 - (1 - (rCMB + 0.035)) * Math.pow(frac, 0.92));

      rays.push({
        id: `P-${deltaSigned}`,
        wave: 'P',
        deltaSignedDeg: deltaSigned,
        points: sampleArc(sourceDeg, endDeg, rBottom, 26),
      });

      rays.push({
        id: `S-${deltaSigned}`,
        wave: 'S',
        deltaSignedDeg: deltaSigned,
        points: sampleArc(sourceDeg, endDeg, rBottom + 0.014, 26),
      });
    }
  }

  // 2) Core-refracted PKP & PKIKP P-waves emerging between 144..176 deg (no S-waves can enter liquid core!)
  const coreTargets = [
    { delta: 146, entryDelta: 52, rCoreBottom: rICB + 0.06, wave: 'PKP' as const },
    { delta: 162, entryDelta: 62, rCoreBottom: rICB * 0.65, wave: 'PKIKP' as const },
    { delta: 176, entryDelta: 74, rCoreBottom: rICB * 0.18, wave: 'PKIKP' as const },
  ];

  for (const sign of [-1, 1] as const) {
    for (const cfg of coreTargets) {
      const deltaSigned = sign * cfg.delta;
      const entryDeg = sourceDeg + sign * cfg.entryDelta;
      const exitDeg = sourceDeg + sign * (cfg.delta - cfg.entryDelta);
      const endDeg = sourceDeg + deltaSigned;

      const pts: [number, number][] = [];
      // Leg 1: surface (1.0) -> CMB (rCMB)
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const a = sourceDeg + (entryDeg - sourceDeg) * t;
        const r = 1 - (1 - rCMB) * Math.pow(t, 0.92);
        pts.push(polarToCrossSectionXY(a, r));
      }
      // Leg 2: refracted across outer/inner core -> exit CMB
      for (let i = 1; i <= 14; i++) {
        const t = i / 14;
        const a = entryDeg + (exitDeg - entryDeg) * t;
        const dive = Math.sin(Math.PI * t);
        const r = rCMB - (rCMB - cfg.rCoreBottom) * Math.pow(dive, 0.9);
        pts.push(polarToCrossSectionXY(a, r));
      }
      // Leg 3: CMB (rCMB) -> antipodal surface (1.0)
      for (let i = 1; i <= 8; i++) {
        const t = i / 8;
        const a = exitDeg + (endDeg - exitDeg) * t;
        const r = rCMB + (1 - rCMB) * Math.pow(t, 1.08);
        pts.push(polarToCrossSectionXY(a, r));
      }

      rays.push({
        id: `${cfg.wave}-${deltaSigned}`,
        wave: cfg.wave,
        deltaSignedDeg: deltaSigned,
        points: pts,
      });
    }
  }

  return rays;
}

/**
 * Classifies seismic visibility and arrival times at angular distance `deltaDeg` from epicenter.
 * Shadow zones follow PREM:
 * - 0..103 deg: direct P + direct S
 * - 104..142 deg: P shadow zone & S shadow zone (diffracted weak energy neglected for clarity)
 * - 143..180 deg: core-refracted PKP/PKIKP arrives, while S-waves remain absent (liquid outer core)
 */
export function analyzeStation(rawDeltaDeg: number): StationAnalysis {
  const deltaDeg = Math.round(Math.max(0, Math.min(180, rawDeltaDeg)));

  if (deltaDeg <= 103) {
    const pArrivalSec = Math.round(28 + deltaDeg * 7.6);
    const sArrivalSec = Math.round(pArrivalSec * 1.78);
    return {
      deltaDeg,
      hasP: true,
      hasS: true,
      hasPKIKP: false,
      shadowStatus: 'direct',
      shadowLabel: 'Zona Gelombang Langsung (P & S Tercatat)',
      pArrivalSec,
      sArrivalSec,
      pPhaseName: 'P langsung (mantel)',
    };
  }

  if (deltaDeg <= 142) {
    return {
      deltaDeg,
      hasP: false,
      hasS: false,
      hasPKIKP: false,
      shadowStatus: 'both-shadow',
      shadowLabel: 'Zona Bayangan P & S (104°–142°): terbias oleh Inti Luar cair',
      pArrivalSec: null,
      sArrivalSec: null,
      pPhaseName: 'Terbias menjauh',
    };
  }

  const pArrivalSec = Math.round(1150 + (deltaDeg - 142) * 1.9);
  return {
    deltaDeg,
    hasP: true,
    hasS: false,
    hasPKIKP: true,
    shadowStatus: 's-shadow-pkp',
    shadowLabel: 'Zona Bayangan S (104°–180°): Hanya PKIKP menembus inti cair!',
    pArrivalSec,
    sArrivalSec: null,
    pPhaseName: 'PKP / PKIKP (menembus inti)',
  };
}

export type SeismogramSample = {
  tSec: number;
  amplitude: number;
};

/** Generates a realistic deterministic seismogram trace for `deltaDeg` over [0..durationSec]. */
export function syntheticSeismogram(rawDeltaDeg: number, durationSec = 1800, count = 360): SeismogramSample[] {
  const info = analyzeStation(rawDeltaDeg);
  const out: SeismogramSample[] = [];
  for (let i = 0; i <= count; i++) {
    const t = (i / count) * durationSec;
    // Ambient microseism background noise
    let amp = Math.sin(t * 0.45) * 0.025 + Math.sin(t * 1.13) * 0.015;

    if (info.hasP && info.pArrivalSec !== null && t >= info.pArrivalSec) {
      const dt = t - info.pArrivalSec;
      const env = Math.exp(-dt / 55);
      const gain = info.hasPKIKP ? 0.44 : 0.5;
      amp += gain * env * Math.sin(dt * 0.32 + 0.95);
    }

    if (info.hasS && info.sArrivalSec !== null && t >= info.sArrivalSec) {
      const dt = t - info.sArrivalSec;
      const env = Math.exp(-dt / 85);
      amp += 0.94 * env * Math.sin(dt * 0.24 + 0.85);
    }

    out.push({ tSec: Math.round(t), amplitude: Math.max(-1, Math.min(1, amp)) });
  }
  return out;
}
