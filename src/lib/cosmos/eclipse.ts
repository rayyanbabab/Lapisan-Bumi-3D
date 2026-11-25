export type EclipseKind = 'none' | 'partial' | 'total';
export type TideRegime = 'spring' | 'moderate' | 'neap';

export type MoonPhasePreset = {
  id: string;
  label: string;
  phaseDeg: number;
  note: string;
};

export const MOON_PHASE_PRESETS: MoonPhasePreset[] = [
  {
    id: 'solar-eclipse',
    label: 'Gerhana Matahari (0°)',
    phaseDeg: 0,
    note: 'Bulan berada tepat di antara Bumi dan Matahari; umbra menyentuh permukaan Bumi dan pasang purnama memuncak.',
  },
  {
    id: 'neap-first',
    label: 'Pasang Perbani (90°)',
    phaseDeg: 90,
    note: 'Gaya pasang Bulan dan Matahari membentuk sudut 90° dan saling melemahkan; amplitudo pasang laut minimum.',
  },
  {
    id: 'lunar-eclipse',
    label: 'Gerhana Bulan Total (180°)',
    phaseDeg: 180,
    note: 'Bulan masuk penuh ke kerucut umbra Bumi dan tampak merah tembaga (Blood Moon) akibat hamburan Rayleigh atmosfer.',
  },
  {
    id: 'neap-third',
    label: 'Kuartir Akhir (270°)',
    phaseDeg: 270,
    note: 'Fase Bulan separuh akhir (pasca-purnama) dengan konfigurasi kuadrature yang menghasilkan pasang perbani.',
  },
];

export type EclipseAnalysis = {
  phaseDeg: number;
  phaseRad: number;
  illuminationPct: number;
  phaseName: string;
  solarEclipse: EclipseKind;
  solarEclipseStrength: number;
  lunarEclipse: EclipseKind;
  lunarEclipseStrength: number;
  tideRegime: TideRegime;
  tideRegimeLabel: string;
  tideAmplitudeFactor: number;
};

/** Normalize any phase angle into [0, 360). */
export function normalizePhaseDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

/**
 * Angular distance from a target phase angle (e.g. 0 deg for solar eclipse, 180 deg for lunar eclipse).
 */
export function angularDistanceDeg(aDeg: number, bDeg: number): number {
  const diff = Math.abs(normalizePhaseDeg(aDeg) - normalizePhaseDeg(bDeg));
  return diff > 180 ? 360 - diff : diff;
}

/**
 * Converts solar-relative Moon phase angle (0 deg = New Moon between Earth & Sun,
 * 180 deg = Full Moon behind Earth) into orbit angle matching SolarSystem ecliptic basis `(eZ, eX, eY)`.
 */
export function moonOrbitAngleFromPhaseDeg(phaseDeg: number): number {
  const rad = (normalizePhaseDeg(phaseDeg) * Math.PI) / 180;
  return Math.PI - rad;
}

/** Reverse mapping from SolarSystem orbit angle back to [0, 360) phase degrees. */
export function phaseDegFromMoonOrbitAngle(orbitAngleRad: number): number {
  const rad = Math.PI - orbitAngleRad;
  return normalizePhaseDeg((rad * 180) / Math.PI);
}

/**
 * Evaluates lunar illumination, solar/lunar eclipse states, and spring/neap tidal forcing.
 */
export function analyzeMoonPhase(rawPhaseDeg: number): EclipseAnalysis {
  const phaseDeg = normalizePhaseDeg(rawPhaseDeg);
  const phaseRad = (phaseDeg * Math.PI) / 180;

  // Illumination fraction: 0% at New Moon (0 deg), 100% at Full Moon (180 deg)
  const illuminationPct = Math.round(((1 - Math.cos(phaseRad)) * 50) * 10) / 10;

  let phaseName = 'Bulan Baru';
  if (phaseDeg >= 10 && phaseDeg < 80) phaseName = 'Sabit Awal';
  else if (phaseDeg >= 80 && phaseDeg <= 100) phaseName = 'Perempat Awal';
  else if (phaseDeg > 100 && phaseDeg < 170) phaseName = 'Cembung Awal';
  else if (phaseDeg >= 170 && phaseDeg <= 190) phaseName = 'Bulan Purnama';
  else if (phaseDeg > 190 && phaseDeg < 260) phaseName = 'Cembung Akhir';
  else if (phaseDeg >= 260 && phaseDeg <= 280) phaseName = 'Perempat Akhir';
  else if (phaseDeg > 280 && phaseDeg < 350) phaseName = 'Sabit Akhir';

  const distSolar = angularDistanceDeg(phaseDeg, 0);
  const solarEclipse: EclipseKind = distSolar <= 4 ? 'total' : distSolar <= 12 ? 'partial' : 'none';
  const solarEclipseStrength = distSolar <= 12 ? Math.max(0, Math.min(1, 1 - distSolar / 12)) : 0;

  const distLunar = angularDistanceDeg(phaseDeg, 180);
  const lunarEclipse: EclipseKind = distLunar <= 6 ? 'total' : distLunar <= 15 ? 'partial' : 'none';
  const lunarEclipseStrength = distLunar <= 15 ? Math.max(0, Math.min(1, 1 - distLunar / 15)) : 0;

  // Tidal interference between Moon (~69%) and Sun (~31%): |0.69 * cos(2theta) + 0.31|
  const absCos = Math.abs(Math.cos(phaseRad));
  const tideAmplitudeFactor = Math.round((0.38 + 0.62 * absCos) * 100) / 100;

  let tideRegime: TideRegime = 'moderate';
  let tideRegimeLabel = 'Pasang Menengah';
  if (absCos >= 0.78) {
    tideRegime = 'spring';
    tideRegimeLabel = 'Pasang Purnama (Spring Tide)';
  } else if (absCos <= 0.35) {
    tideRegime = 'neap';
    tideRegimeLabel = 'Pasang Perbani (Neap Tide)';
  }

  return {
    phaseDeg,
    phaseRad,
    illuminationPct,
    phaseName,
    solarEclipse,
    solarEclipseStrength,
    lunarEclipse,
    lunarEclipseStrength,
    tideRegime,
    tideRegimeLabel,
    tideAmplitudeFactor,
  };
}
