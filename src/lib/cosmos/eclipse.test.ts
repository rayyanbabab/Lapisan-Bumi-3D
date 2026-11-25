import { describe, expect, it } from 'vitest';
import {
  MOON_PHASE_PRESETS,
  analyzeMoonPhase,
  moonOrbitAngleFromPhaseDeg,
  phaseDegFromMoonOrbitAngle,
} from './eclipse';

describe('eclipse and tidal physics helper', () => {
  it('identifies Total Solar Eclipse and Spring Tide at 0 degrees', () => {
    const res = analyzeMoonPhase(0);
    expect(res.phaseName).toBe('Bulan Baru');
    expect(res.illuminationPct).toBe(0);
    expect(res.solarEclipse).toBe('total');
    expect(res.solarEclipseStrength).toBe(1);
    expect(res.lunarEclipse).toBe('none');
    expect(res.tideRegime).toBe('spring');
    expect(res.tideAmplitudeFactor).toBe(1);
  });

  it('identifies Total Lunar Eclipse (Blood Moon) and Spring Tide at 180 degrees', () => {
    const res = analyzeMoonPhase(180);
    expect(res.phaseName).toBe('Bulan Purnama');
    expect(res.illuminationPct).toBe(100);
    expect(res.lunarEclipse).toBe('total');
    expect(res.lunarEclipseStrength).toBe(1);
    expect(res.solarEclipse).toBe('none');
    expect(res.tideRegime).toBe('spring');
  });

  it('identifies Neap Tide at quadrature (90 deg and 270 deg)', () => {
    for (const deg of [90, 270]) {
      const res = analyzeMoonPhase(deg);
      expect(res.illuminationPct).toBeCloseTo(50, 1);
      expect(res.tideRegime).toBe('neap');
      expect(res.tideAmplitudeFactor).toBeCloseTo(0.38, 2);
      expect(res.solarEclipse).toBe('none');
      expect(res.lunarEclipse).toBe('none');
    }
  });

  it('round-trips orbit angle and phase degrees consistently', () => {
    for (const preset of MOON_PHASE_PRESETS) {
      const angle = moonOrbitAngleFromPhaseDeg(preset.phaseDeg);
      const restored = phaseDegFromMoonOrbitAngle(angle);
      expect(restored).toBeCloseTo(preset.phaseDeg, 4);
    }
  });
});
