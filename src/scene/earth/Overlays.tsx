import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  Line,
  LineBasicMaterial,
  MathUtils,
  Mesh,
  PointsMaterial,
  ShaderMaterial,
  Vector3,
} from 'three';
import { scaleMarkers } from '@/content/markers';
import { displayRadius } from '@/lib/profile/scale';
import { useEarth } from '@/store/earth';
import { live } from './live';
import { facePoint, faceNormal, setAnchor } from './EarthScene';
import { fetchRecentEarthquakes } from '@/lib/earthquakes';
import type { Earthquake } from '@/content/earthquakes';
import { Volcanoes } from './Volcanoes';

const outerCut = () => live.list.find((l) => l.kind === 'interior' && l.index === 0 && l.opacity > 0.5)?.cut ?? 0;

/** Convert geographic lat/lon to 3D Cartesian coordinates on Earth sphere. */
export function latLonToVector3(lat: number, lon: number, radius = 1.0025, out = new Vector3()): Vector3 {
  const u = (lon + 180) / 360 - live.lonOffset;
  const th = MathUtils.degToRad(90 - lat);
  const ph = u * Math.PI * 2;
  return out.set(-Math.cos(ph) * Math.sin(th) * radius, Math.cos(th) * radius, Math.sin(ph) * Math.sin(th) * radius);
}

/** Glowing marker + arc on the labelled cut face showing the current journey altitude. */
function DepthMarker() {
  const dot = useRef<Mesh>(null);
  const arc = useRef<Group>(null);
  const r = useRef(1);
  const arcGeo = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = -Math.PI / 2 + (i / 96) * Math.PI;
      pts.push(-Math.cos(a), Math.sin(a), 0);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pts), 3));
    return g;
  }, []);
  const arcMat = useMemo(
    () => new LineBasicMaterial({ color: '#fff7c2', transparent: true, opacity: 0.85, depthTest: false, toneMapped: false }),
    [],
  );
  const arcLine = useMemo(() => {
    const l = new Line(arcGeo, arcMat);
    l.renderOrder = 19;
    l.frustumCulled = false;
    return l;
  }, [arcGeo, arcMat]);

  useFrame((_, dt) => {
    const s = useEarth.getState();
    const a = setAnchor('journey', 0, 4);
    const cut = outerCut();
    const on = s.depthKm !== null && cut > 0.2 && s.view !== 'explode';
    if (dot.current) dot.current.visible = on;
    if (arc.current) arc.current.visible = on;
    if (!on || s.depthKm === null) return;
    const target = displayRadius(s.depthKm, s.scaleMode);
    r.current += (target - r.current) * Math.min(1, dt * 8);
    const host = live.list.find((l) => l.kind === 'interior' && l.opacity > 0.5 && r.current <= l.rOuter && r.current >= l.rInner);
    const c = host && host.cut > 0.2 ? host.cut : cut;
    facePoint(a.pos, c, Math.max(r.current, 0.012), 0, 0, 0.012);
    a.normal = faceNormal(a.normal ?? new Vector3(), c);
    a.visible = 1;
    dot.current?.position.copy(a.pos);
    dot.current?.scale.setScalar(0.014 + 0.004 * Math.sin(live.time * 4));
    if (arc.current) {
      arc.current.rotation.y = c / 2;
      arc.current.scale.setScalar(Math.max(r.current, 0.012));
      arc.current.position.set(Math.cos(c / 2) * 0.006, 0, Math.sin(c / 2) * 0.006);
    }
  });

  return (
    <>
      <mesh ref={dot} renderOrder={20}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial color={[4, 3.4, 1.6]} toneMapped={false} depthTest={false} transparent />
      </mesh>
      <group ref={arc}>
        <primitive object={arcLine} />
      </group>
    </>
  );
}

/** Scale comparison ticks (Everest, ISS, Kola, …) on the second cut face. */
function ScaleMarkers() {
  const refs = useRef<(Mesh | null)[]>([]);
  useFrame(() => {
    const s = useEarth.getState();
    const cut = outerCut();
    const half = cut / 2;
    scaleMarkers.forEach((m, i) => {
      const on = (m.id === 'karman' ? s.overlays.karman || s.overlays.markers : s.overlays.markers) && cut > 0.2 && s.view !== 'explode';
      const a = setAnchor(`mk:${m.id}`, on ? 1 : 0, 2);
      const mesh = refs.current[i];
      if (mesh) mesh.visible = on;
      if (!on) return;
      const r = displayRadius(m.altKm, s.scaleMode);
      const phi = MathUtils.degToRad(m.phiDeg);
      const c = Math.cos(phi) * r;
      a.pos.set(Math.sin(half) * c - Math.cos(half) * 0.008, Math.sin(phi) * r, Math.cos(half) * c + Math.sin(half) * 0.008);
      a.normal = (a.normal ?? new Vector3()).set(-Math.cos(half), 0, Math.sin(half));
      mesh?.position.copy(a.pos);
    });
  });

  return (
    <>
      {scaleMarkers.map((m, i) => (
        <mesh key={m.id} ref={(el) => void (refs.current[i] = el)} renderOrder={18}>
          <sphereGeometry args={[0.009, 12, 8]} />
          <meshBasicMaterial color={[2.5, 2.5, 2.5]} toneMapped={false} depthTest={false} transparent />
        </mesh>
      ))}
    </>
  );
}

const LINE_VERT = /* glsl */ `
varying vec3 vObj;
void main(){ vObj = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
const LINE_FRAG = /* glsl */ `
uniform float uCut, uOpacity; uniform vec3 uColor;
varying vec3 vObj;
void main(){
  if (uCut > 0.0001 && abs(atan(vObj.x, vObj.z)) < uCut * 0.5) discard;
  gl_FragColor = vec4(uColor, uOpacity);
}`;

/** Tectonic Plate boundaries (PB2002) and Pacific Ring of Fire draped on surface. */
function Plates() {
  const onPlates = useEarth((s) => s.overlays.plates);
  const onRingOfFire = useEarth((s) => s.overlays.ringOfFire);
  const [lines, setLines] = useState<number[][][] | null>(null);

  useEffect(() => {
    if ((!onPlates && !onRingOfFire) || lines) return;
    let alive = true;
    fetch('./data/plates.json')
      .then((r) => r.json())
      .then((d: number[][][]) => alive && setLines(d))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [onPlates, onRingOfFire, lines]);

  const { geoAll, geoRing } = useMemo(() => {
    if (!lines) return { geoAll: null, geoRing: null };
    const posAll: number[] = [];
    const posRing: number[] = [];
    const R = 1.0028;

    const at = (lon: number, lat: number) => {
      const u = (lon + 180) / 360 - live.lonOffset;
      const th = MathUtils.degToRad(90 - lat);
      const ph = u * Math.PI * 2;
      return [-Math.cos(ph) * Math.sin(th) * R, Math.cos(th) * R, Math.sin(ph) * Math.sin(th) * R];
    };

    for (const line of lines) {
      // Approximate Pacific Ring of Fire lines by longitude/latitude bounding
      const isPacificRim = line.some(([lon, lat]) => (lon > 100 || lon < -60) && lat > -65 && lat < 68);
      for (let i = 1; i < line.length; i++) {
        if (Math.abs(line[i][0] - line[i - 1][0]) > 180) continue;
        const p1 = at(line[i - 1][0], line[i - 1][1]);
        const p2 = at(line[i][0], line[i][1]);
        posAll.push(...p1, ...p2);
        if (isPacificRim) posRing.push(...p1, ...p2);
      }
    }

    const gA = new BufferGeometry();
    gA.setAttribute('position', new BufferAttribute(new Float32Array(posAll), 3));
    const gR = new BufferGeometry();
    gR.setAttribute('position', new BufferAttribute(new Float32Array(posRing), 3));
    return { geoAll: gA, geoRing: gR };
  }, [lines]);

  const matPlates = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: LINE_VERT,
        fragmentShader: LINE_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: { uCut: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: new Vector3(2.8, 1.4, 0.3) } },
      }),
    [],
  );

  const matRing = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: LINE_VERT,
        fragmentShader: LINE_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: { uCut: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: new Vector3(3.8, 0.4, 0.1) } },
      }),
    [],
  );

  useFrame((_, dt) => {
    const s = useEarth.getState();
    const cut = outerCut();
    matPlates.uniforms.uCut.value = cut;
    matRing.uniforms.uCut.value = cut;

    const targetPlates = s.overlays.plates && s.view !== 'explode' ? 0.95 : 0;
    matPlates.uniforms.uOpacity.value += (targetPlates - matPlates.uniforms.uOpacity.value) * Math.min(1, dt * 5);

    const targetRing = s.overlays.ringOfFire && s.view !== 'explode' ? 1.0 : 0;
    matRing.uniforms.uOpacity.value += (targetRing - matRing.uniforms.uOpacity.value) * Math.min(1, dt * 5);
  });

  return (
    <>
      {geoAll && <lineSegments geometry={geoAll} material={matPlates} frustumCulled={false} renderOrder={6} />}
      {geoRing && <lineSegments geometry={geoRing} material={matRing} frustumCulled={false} renderOrder={7} />}
    </>
  );
}

/** 3D Earthquakes: Epicenters on the surface + Hypocenters at true subterranean depths. */
function EarthquakesLayer() {
  const on = useEarth((s) => s.overlays.earthquakes);
  const scaleMode = useEarth((s) => s.scaleMode);
  const setSelected = useEarth((s) => s.setSelectedEarthquake);
  const [events, setEvents] = useState<Earthquake[]>([]);

  useEffect(() => {
    let alive = true;
    fetchRecentEarthquakes().then(({ earthquakes, isLive }) => {
      if (!alive) return;
      setEvents(earthquakes);
      useEarth.getState().setEarthquakesList(earthquakes, isLive);
    });
    return () => {
      alive = false;
    };
  }, []);

  const groupRef = useRef<Group>(null);

  useFrame(() => {
    if (!groupRef.current) return;
    const s = useEarth.getState();
    const target = s.overlays.earthquakes && s.view !== 'explode' ? 1 : 0;
    groupRef.current.visible = target > 0.05;
  });

  if (!on || events.length === 0) return null;

  return (
    <group ref={groupRef}>
      {events.map((eq) => {
        // 1. Surface Epicenter (outer sphere)
        const surfPos = latLonToVector3(eq.lat, eq.lon, 1.0035);
        // 2. Deep Hypocenter (inside crust / mantle at actual scaled depth)
        const hypoRadius = displayRadius(-eq.depthKm, scaleMode);
        const hypoPos = latLonToVector3(eq.lat, eq.lon, Math.max(0.01, hypoRadius));

        // Color based on depth: shallow (<70 km: red), intermediate (70-300 km: amber), deep (>300 km: cyan)
        const color = eq.type === 'shallow' ? '#ef4444' : eq.type === 'intermediate' ? '#f59e0b' : '#06b6d4';
        const size = Math.max(0.007, 0.005 + (eq.mag - 2.5) * 0.0022);

        return (
          <group key={eq.id}>
            {/* Surface epicenter indicator */}
            <mesh
              position={surfPos}
              onClick={(e) => {
                e.stopPropagation();
                setSelected(eq);
              }}
            >
              <sphereGeometry args={[size * 0.8, 10, 8]} />
              <meshBasicMaterial color={color} toneMapped={false} />
            </mesh>

            {/* Deep hypocenter inside interior */}
            <mesh
              position={hypoPos}
              onClick={(e) => {
                e.stopPropagation();
                setSelected(eq);
              }}
            >
              <sphereGeometry args={[size * 1.1, 10, 8]} />
              <meshBasicMaterial color={color} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/** Aurora Borealis & Australis glowing oval rings near magnetic poles. */
function Aurora() {
  const meshRef = useRef<Group>(null);

  const ringGeo = useMemo(() => {
    // North aurora oval around 72° N
    const g = new BufferGeometry();
    const pts: number[] = [];
    const n = 64;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const lat = 71 + 3 * Math.sin(a * 2);
      const lon = (a * 180) / Math.PI;
      const v = latLonToVector3(lat, lon, 1.018);
      pts.push(v.x, v.y, v.z);
    }
    // South aurora oval around -67° S
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const lat = -67 + 3 * Math.cos(a * 2);
      const lon = (a * 180) / Math.PI;
      const v = latLonToVector3(lat, lon, 1.018);
      pts.push(v.x, v.y, v.z);
    }
    g.setAttribute('position', new BufferAttribute(new Float32Array(pts), 3));
    return g;
  }, []);

  const mat = useMemo(
    () =>
      new LineBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  useFrame((_, dt) => {
    const s = useEarth.getState();
    const target = (s.overlays.aurora || s.overlays.magnetosphere) && s.view !== 'explode' ? 0.75 : 0;
    mat.opacity += (target - mat.opacity) * Math.min(1, dt * 4);
    if (meshRef.current) meshRef.current.visible = mat.opacity > 0.05;
  });

  return (
    <group ref={meshRef}>
      <lineSegments geometry={ringGeo} material={mat} frustumCulled={false} renderOrder={8} />
    </group>
  );
}

/** Magnetosphere schematic dipole lines + deflected solar wind particles. */
function Magnetosphere() {
  const geoLines = useMemo(() => {
    const pos: number[] = [];
    const sun = live.sun;
    const tmp = new Vector3();
    const push = (v: Vector3) => {
      const d = v.dot(sun);
      tmp.copy(v).addScaledVector(sun, d > 0 ? -d * 0.32 : d * 0.9 * Math.min(1, v.length() / 3));
      pos.push(tmp.x, tmp.y, tmp.z);
    };
    const a = new Vector3();
    const b = new Vector3();
    for (const L of [2.0, 3.0, 4.2]) {
      for (let k = 0; k < 8; k++) {
        const az = (k / 8) * Math.PI * 2 + 0.4;
        const n = 48;
        for (let i = 0; i < n; i++) {
          const pt = (lat: number, out: Vector3) => {
            const r = L * Math.cos(lat) ** 2;
            return out.set(Math.cos(az) * r * Math.cos(lat), r * Math.sin(lat), Math.sin(az) * r * Math.cos(lat));
          };
          const lim = Math.acos(Math.sqrt(1.02 / L));
          pt(-lim + (i / n) * 2 * lim, a);
          pt(-lim + ((i + 1) / n) * 2 * lim, b);
          push(a);
          push(b);
        }
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    return g;
  }, []);

  // Solar wind stream particles
  const { solarWindGeo, solarWindMat } = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i < 90; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.6 + Math.random() * 3.5;
      const x = -3.5 - Math.random() * 3;
      const y = Math.sin(angle) * radius;
      const z = Math.cos(angle) * radius;
      pts.push(x, y, z);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pts), 3));
    const m = new PointsMaterial({
      color: '#38bdf8',
      size: 0.04,
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    return { solarWindGeo: g, solarWindMat: m };
  }, []);

  const lineMat = useMemo(
    () =>
      new LineBasicMaterial({ color: '#38e8ff', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }),
    [],
  );

  useFrame((_, dt) => {
    const s = useEarth.getState();
    const target = s.overlays.magnetosphere && s.view !== 'explode' ? 0.35 : 0;
    lineMat.opacity += (target - lineMat.opacity) * Math.min(1, dt * 4);
    solarWindMat.opacity += (target * 0.7 - solarWindMat.opacity) * Math.min(1, dt * 4);
    const a = setAnchor('ov:magnetosphere', lineMat.opacity > 0.2 ? 1 : 0, 2);
    a.pos.set(-1.6, 1.75, 0.4);
    a.normal = null;
  });

  return (
    <>
      <lineSegments geometry={geoLines} material={lineMat} frustumCulled={false} renderOrder={7} />
      <points geometry={solarWindGeo} material={solarWindMat} frustumCulled={false} renderOrder={7} />
    </>
  );
}

import { Satellites } from './Satellites';
import { SeismicWaves } from './SeismicWaves';

export function Overlays() {
  return (
    <>
      <Plates />
      <Volcanoes />
      <Satellites />
      <SeismicWaves />
      <EarthquakesLayer />
      <Aurora />
      <Magnetosphere />
      <ScaleMarkers />
      <DepthMarker />
    </>
  );
}
