import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, Color, Line, LineBasicMaterial, Mesh, Vector3 } from 'three';
import { computeSeismicRays, polarToCrossSectionXY } from '@/lib/seismic/rays';
import { displayRadius } from '@/lib/profile/scale';
import { useEarth } from '@/store/earth';
import { prefersReducedMotion } from './live';

/** 3D/Cross-section P & S wave ray tracer rendered across Earth's cut plane (`z = 0.016`). */
export function SeismicWaves() {
  const seismicMode = useEarth((s) => s.seismicMode);
  const view = useEarth((s) => s.view);
  const scaleMode = useEarth((s) => s.scaleMode);
  const sourceDeg = useEarth((s) => s.seismicSourceDeg);
  const stationDeltaDeg = useEarth((s) => s.seismicStationDeg);
  const playing = useEarth((s) => s.seismicPlaying);
  const reduced = useMemo(prefersReducedMotion, []);

  const rayObjects = useMemo(() => {
    const rays = computeSeismicRays(sourceDeg, scaleMode);
    return rays.map((r) => {
      const coords = new Float32Array(r.points.length * 3);
      r.points.forEach(([x, y], i) => {
        coords[i * 3] = x;
        coords[i * 3 + 1] = y;
        coords[i * 3 + 2] = r.wave === 'S' ? 0.019 : 0.015;
      });
      const geo = new BufferGeometry();
      geo.setAttribute('position', new BufferAttribute(coords, 3));
      const color = r.wave === 'S' ? '#ef4444' : r.wave === 'P' ? '#fbbf24' : '#fde047';
      const mat = new LineBasicMaterial({
        color: new Color(color),
        transparent: true,
        opacity: r.wave === 'S' ? 0.78 : 0.88,
        depthWrite: false,
      });
      return {
        meta: r,
        line: new Line(geo, mat),
        geo,
        mat,
      };
    });
  }, [sourceDeg, scaleMode]);

  // CMB reference ring on cut plane so S-wave blockage boundary (2.891 km) is unmistakable
  const cmbRing = useMemo(() => {
    const rCMB = displayRadius(-2891, scaleMode);
    const segs = 72;
    const pts = new Float32Array((segs + 1) * 3);
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts[i * 3] = Math.cos(a) * rCMB;
      pts[i * 3 + 1] = Math.sin(a) * rCMB;
      pts[i * 3 + 2] = 0.013;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pts, 3));
    const m = new LineBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.55, depthWrite: false });
    return { line: new Line(g, m), geo: g, mat: m };
  }, [scaleMode]);

  useEffect(() => {
    return () => {
      rayObjects.forEach((o) => {
        o.geo.dispose();
        o.mat.dispose();
      });
    };
  }, [rayObjects]);

  useEffect(() => {
    return () => {
      cmbRing.geo.dispose();
      cmbRing.mat.dispose();
    };
  }, [cmbRing]);

  const pulseRefs = useRef<(Mesh | null)[]>([]);
  const phaseRef = useRef(0.38);

  useFrame((_, rawDt) => {
    if (!seismicMode || view === 'explode') return;
    const dt = Math.min(rawDt, 0.05);
    if (playing && !reduced) {
      phaseRef.current = (phaseRef.current + dt * 0.24) % 1;
    }
    const baseT = phaseRef.current;

    rayObjects.forEach((o, idx) => {
      const mesh = pulseRefs.current[idx];
      if (!mesh) return;
      const pts = o.meta.points;
      if (pts.length < 2) return;
      // S-waves travel ~0.58x slower than P-waves
      const speedFactor = o.meta.wave === 'S' ? 0.62 : 1.0;
      const t = (baseT * speedFactor) % 1;
      const posIdx = t * (pts.length - 1);
      const i0 = Math.floor(posIdx);
      const i1 = Math.min(pts.length - 1, i0 + 1);
      const alpha = posIdx - i0;
      const x = pts[i0][0] + (pts[i1][0] - pts[i0][0]) * alpha;
      const y = pts[i0][1] + (pts[i1][1] - pts[i0][1]) * alpha;
      mesh.position.set(x, y, o.meta.wave === 'S' ? 0.028 : 0.025);
    });
  });

  if (!seismicMode || view === 'explode') return null;

  const [epiX, epiY] = polarToCrossSectionXY(sourceDeg, 1.005);
  const [staX, staY] = polarToCrossSectionXY(sourceDeg + stationDeltaDeg, 1.005);
  const [epiLabelVec, staLabelVec] = [new Vector3(epiX, epiY, 0.03), new Vector3(staX, staY, 0.03)];

  return (
    <group>
      <primitive object={cmbRing.line} />
      {rayObjects.map((o, idx) => (
        <group key={o.meta.id}>
          <primitive object={o.line} />
          <mesh
            ref={(el) => {
              pulseRefs.current[idx] = el;
            }}
          >
            <sphereGeometry args={[o.meta.wave === 'S' ? 0.018 : 0.022, 10, 8]} />
            <meshBasicMaterial color={o.meta.wave === 'S' ? '#fca5a5' : '#fef08a'} />
          </mesh>
        </group>
      ))}

      {/* Epicenter source burst marker */}
      <mesh position={epiLabelVec}>
        <sphereGeometry args={[0.042, 16, 12]} />
        <meshBasicMaterial color="#facc15" />
      </mesh>
      <mesh position={epiLabelVec}>
        <ringGeometry args={[0.055, 0.078, 24]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={0.85} />
      </mesh>

      {/* Active Seismograph Receiver Station pin */}
      <mesh position={staLabelVec}>
        <sphereGeometry args={[0.036, 14, 10]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
      <mesh position={staLabelVec}>
        <ringGeometry args={[0.048, 0.068, 24]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} />
      </mesh>
    </group>
  );
}
