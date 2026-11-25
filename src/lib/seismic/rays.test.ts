import { describe, expect, it } from 'vitest';
import { displayRadius } from '../profile/scale';
import { analyzeStation, computeSeismicRays, syntheticSeismogram } from './rays';

describe('seismic wave ray tracer and shadow zone analysis', () => {
  it('blocks S-waves at Gutenberg CMB while refracting PKIKP P-waves to antipodal distances', () => {
    const rays = computeSeismicRays(0, 'exaggerated');
    const pDirect = rays.filter((r) => r.wave === 'P');
    const sDirect = rays.filter((r) => r.wave === 'S');
    const coreP = rays.filter((r) => r.wave === 'PKP' || r.wave === 'PKIKP');

    expect(pDirect.length).toBe(8);
    expect(sDirect.length).toBe(8);
    expect(coreP.length).toBe(6);

    const rCMB = displayRadius(-2891, 'exaggerated');
    // Every S-wave point stays strictly outside the liquid outer core (Gutenberg boundary)
    for (const sRay of sDirect) {
      for (const [x, y] of sRay.points) {
        const r = Math.hypot(x, y);
        expect(r).toBeGreaterThan(rCMB);
      }
    }

    // Core P rays actually cross inside rCMB
    const minCoreRadius = Math.min(...coreP.flatMap((r) => r.points.map(([x, y]) => Math.hypot(x, y))));
    expect(minCoreRadius).toBeLessThan(rCMB * 0.5);
  });

  it('classifies direct, P+S shadow (104-142), and S-shadow/PKIKP (143-180) zones', () => {
    const direct = analyzeStation(45);
    expect(direct.hasP).toBe(true);
    expect(direct.hasS).toBe(true);
    expect(direct.shadowStatus).toBe('direct');
    expect(direct.sArrivalSec!).toBeGreaterThan(direct.pArrivalSec!);

    const shadow = analyzeStation(120);
    expect(shadow.hasP).toBe(false);
    expect(shadow.hasS).toBe(false);
    expect(shadow.shadowStatus).toBe('both-shadow');

    const antipode = analyzeStation(165);
    expect(antipode.hasP).toBe(true);
    expect(antipode.hasPKIKP).toBe(true);
    expect(antipode.hasS).toBe(false);
    expect(antipode.shadowStatus).toBe('s-shadow-pkp');
  });

  it('produces stronger S wave peak at 60 deg than in shadow zone 120 deg', () => {
    const waveDirect = syntheticSeismogram(60);
    const waveShadow = syntheticSeismogram(120);
    const maxDirect = Math.max(...waveDirect.map((s) => Math.abs(s.amplitude)));
    const maxShadow = Math.max(...waveShadow.map((s) => Math.abs(s.amplitude)));
    expect(maxDirect).toBeGreaterThan(0.5);
    expect(maxShadow).toBeLessThan(0.1);
  });
});
