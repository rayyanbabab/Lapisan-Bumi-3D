import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineLoop,
  MathUtils,
  ShaderMaterial,
  Vector3,
} from 'three';
import { useEarth } from '@/store/earth';
import { live, prefersReducedMotion } from './live';
import { latLonToVector3 } from './Overlays';

/** Translucent Van Allen radiation torus plasma shader (dipole-trapped charged particle belts). */
const BELT_VERT = /* glsl */ `
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vNormalW = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const BELT_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uTime, uOpacity, uBoost;
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 N = normalize(vNormalW);
  float rim = pow(1.0 - abs(dot(N, V)), 1.7);
  float shimmer = 0.85 + 0.15 * sin(vWorld.x * 4.5 + vWorld.z * 4.5 - uTime * 1.4);
  float a = uOpacity * (0.35 + 0.85 * rim) * shimmer * (1.0 + 0.6 * uBoost);
  gl_FragColor = vec4(uColor * (1.0 + 0.4 * uBoost), clamp(a, 0.0, 0.72));
}
`;

function createCircleLoop(radius: number, color: string, opacity: number, segments = 96): LineLoop {
  const pts = new Float32Array(segments * 3);
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts[i * 3] = Math.cos(a) * radius;
    pts[i * 3 + 1] = 0;
    pts[i * 3 + 2] = Math.sin(a) * radius;
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pts, 3));
  const mat = new LineBasicMaterial({ color: new Color(color), transparent: true, opacity, depthWrite: false });
  return new LineLoop(geo, mat);
}

/** Compressed visual orbital radii (actual 지구=1: ISS 1.06, GPS 4.17, GEO 6.61 R_earth). */
const LEO_R = 1.28;
const INNER_BELT_R = 1.66;
const MEO_R = 2.02;
const OUTER_BELT_R = 2.52;
const GEO_R = 3.05;

const GPS_PHASES = [0, 1.05, 2.09, 3.14, 4.19, 5.24];
const GPS_PLANE_ROTS: [number, number, number][] = [
  [MathUtils.degToRad(55), 0, 0],
  [MathUtils.degToRad(55), MathUtils.degToRad(120), 0],
  [MathUtils.degToRad(55), MathUtils.degToRad(240), 0],
];

/** Detailed tiny 3D satellite spacecraft mesh (bus + solar wings + dish) centered locally. */
function SpacecraftMesh({
  kind,
  selected,
  hovered,
  id,
}: {
  kind: 'iss' | 'gps' | 'geo-nusantara';
  selected: boolean;
  hovered: boolean;
  id: string;
}) {
  const active = selected || hovered;
  const wingColor = kind === 'iss' ? '#d97706' : kind === 'gps' ? '#2563eb' : '#0ea5e9';
  const bodyColor = active ? '#fef08a' : '#e2e8f0';
  const scale = kind === 'iss' ? 1.25 : kind === 'geo-nusantara' ? 1.18 : 0.9;

  return (
    <group scale={scale} userData={{ satelliteId: id }}>
      {/* Central bus / truss */}
      <mesh userData={{ satelliteId: id }}>
        <boxGeometry args={kind === 'iss' ? [0.16, 0.028, 0.032] : [0.048, 0.048, 0.068]} />
        <meshStandardMaterial color={bodyColor} metalness={0.65} roughness={0.28} emissive={active ? '#f59e0b' : '#000000'} emissiveIntensity={active ? 0.45 : 0} />
      </mesh>
      {/* Left solar array wing */}
      <mesh position={[kind === 'iss' ? -0.05 : -0.085, 0, kind === 'iss' ? 0.075 : 0]} userData={{ satelliteId: id }}>
        <boxGeometry args={kind === 'iss' ? [0.045, 0.008, 0.11] : [0.095, 0.008, 0.036]} />
        <meshStandardMaterial color={wingColor} metalness={0.5} roughness={0.22} emissive={wingColor} emissiveIntensity={active ? 0.5 : 0.18} />
      </mesh>
      {/* Right solar array wing */}
      <mesh position={[kind === 'iss' ? 0.05 : 0.085, 0, kind === 'iss' ? -0.075 : 0]} userData={{ satelliteId: id }}>
        <boxGeometry args={kind === 'iss' ? [0.045, 0.008, 0.11] : [0.095, 0.008, 0.036]} />
        <meshStandardMaterial color={wingColor} metalness={0.5} roughness={0.22} emissive={wingColor} emissiveIntensity={active ? 0.5 : 0.18} />
      </mesh>
      {/* Forgiving invisible sphere hitbox for effortless clicking */}
      <mesh userData={{ satelliteId: id }}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

/** 3D Orbiting Satellites (ISS, GPS, GEO Nusantara) & Inner/Outer Van Allen Radiation Belts. */
export function Satellites() {
  const show = useEarth((s) => s.overlays.satellites);
  const view = useEarth((s) => s.view);
  const selectedId = useEarth((s) => s.selectedSatelliteId);
  const hoveredId = useEarth((s) => s.hoveredSatelliteId);
  const reduced = useMemo(prefersReducedMotion, []);

  const rootRef = useRef<Group>(null);
  const issRef = useRef<Group>(null);
  const gpsRefs = useRef<(Group | null)[]>([]);
  const simRef = useRef(0);

  // Register satellite group on `live` so EarthScene Picker handles click/hover
  useEffect(() => {
    live.satelliteRoot = show && view !== 'explode' ? rootRef.current : null;
    return () => {
      live.satelliteRoot = null;
    };
  }, [show, view]);

  // Pre-build orbit guide rings & belt shader materials
  const { leoRing, gpsRings, geoRing, innerBeltMat, outerBeltMat, geoAnchorPos, geoNadirLine } = useMemo(() => {
    const leo = createCircleLoop(LEO_R, '#f59e0b', 0.42);
    const gps = GPS_PLANE_ROTS.map(() => createCircleLoop(MEO_R, '#38bdf8', 0.24));
    const geo = createCircleLoop(GEO_R, '#34d399', 0.34);

    const innerM = new ShaderMaterial({
      vertexShader: BELT_VERT,
      fragmentShader: BELT_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
      uniforms: {
        uColor: { value: new Color('#f97316') },
        uTime: { value: 0 },
        uOpacity: { value: 0.17 },
        uBoost: { value: 0 },
      },
    });

    const outerM = new ShaderMaterial({
      vertexShader: BELT_VERT,
      fragmentShader: BELT_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
      uniforms: {
        uColor: { value: new Color('#22d3ee') },
        uTime: { value: 0 },
        uOpacity: { value: 0.15 },
        uBoost: { value: 0 },
      },
    });

    // GEO satellite anchored geostationarily over Indonesia (Merah Putih / Himawari sector ~118 E)
    const geoPos = latLonToVector3(0, 118, GEO_R, new Vector3());
    const nadirStart = latLonToVector3(0, 118, 1.02, new Vector3());
    const nadirGeo = new BufferGeometry().setFromPoints([nadirStart, geoPos]);

    return {
      leoRing: leo,
      gpsRings: gps,
      geoRing: geo,
      innerBeltMat: innerM,
      outerBeltMat: outerM,
      geoAnchorPos: geoPos,
      geoNadirLine: nadirGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      leoRing.geometry.dispose();
      (leoRing.material as LineBasicMaterial).dispose();
      gpsRings.forEach((g) => {
        g.geometry.dispose();
        (g.material as LineBasicMaterial).dispose();
      });
      geoRing.geometry.dispose();
      (geoRing.material as LineBasicMaterial).dispose();
      innerBeltMat.dispose();
      outerBeltMat.dispose();
      geoNadirLine.dispose();
    };
  }, [leoRing, gpsRings, geoRing, innerBeltMat, outerBeltMat, geoNadirLine]);

  useFrame((_, rawDt) => {
    if (!show || view === 'explode') return;
    const dt = Math.min(rawDt, 0.05);
    if (!reduced) simRef.current += dt;
    const t = simRef.current;

    innerBeltMat.uniforms.uTime.value = live.time;
    outerBeltMat.uniforms.uTime.value = live.time;
    const boostVal = selectedId ? 0.5 : 0;
    innerBeltMat.uniforms.uBoost.value = boostVal;
    outerBeltMat.uniforms.uBoost.value = boostVal;

    if (issRef.current) {
      const a = 0.6 + t * 0.55;
      issRef.current.position.set(Math.cos(a) * LEO_R, 0, Math.sin(a) * LEO_R);
      issRef.current.rotation.y = -a;
    }

    GPS_PHASES.forEach((p, idx) => {
      const grp = gpsRefs.current[idx];
      if (!grp) return;
      const a = p + t * 0.16;
      grp.position.set(Math.cos(a) * MEO_R, 0, Math.sin(a) * MEO_R);
      grp.rotation.y = -a;
    });
  });

  if (!show || view === 'explode') return null;

  const issRotX = MathUtils.degToRad(51.6);

  return (
    <group ref={rootRef}>
      {/* Dipole-tilted (~11 deg) Inner & Outer Van Allen Radiation Belts */}
      <group rotation={[Math.PI / 2 + MathUtils.degToRad(11), 0, MathUtils.degToRad(6)]}>
        <mesh material={innerBeltMat} raycast={() => null} renderOrder={2}>
          <torusGeometry args={[INNER_BELT_R, 0.21, 18, 64]} />
        </mesh>
        <mesh material={outerBeltMat} raycast={() => null} renderOrder={2}>
          <torusGeometry args={[OUTER_BELT_R, 0.31, 20, 76]} />
        </mesh>
      </group>

      {/* LEO 51.6 deg inclined ISS Orbit + ISS Station */}
      <group rotation={[issRotX, 0.3, 0]}>
        <primitive object={leoRing} />
        <group ref={issRef} position={[LEO_R, 0, 0]} userData={{ satelliteId: 'iss' }}>
          <SpacecraftMesh kind="iss" id="iss" selected={selectedId === 'iss'} hovered={hoveredId === 'iss'} />
        </group>
      </group>

      {/* MEO 55 deg GPS Constellation (safely slotted between Inner & Outer Van Allen belts) */}
      {GPS_PLANE_ROTS.map((rot, planeIdx) => (
        <group key={`gps-plane-${planeIdx}`} rotation={rot}>
          <primitive object={gpsRings[planeIdx]} />
          {[0, 1].map((slot) => {
            const idx = planeIdx * 2 + slot;
            const a = GPS_PHASES[idx];
            return (
              <group
                key={`gps-sat-${idx}`}
                ref={(el) => {
                  gpsRefs.current[idx] = el;
                }}
                position={[Math.cos(a) * MEO_R, 0, Math.sin(a) * MEO_R]}
                userData={{ satelliteId: 'gps' }}
              >
                <SpacecraftMesh kind="gps" id="gps" selected={selectedId === 'gps'} hovered={hoveredId === 'gps'} />
              </group>
            );
          })}
        </group>
      ))}

      {/* GEO 0 deg equatorial orbit + Geostationary Satellite anchored over Indonesia */}
      <primitive object={geoRing} />
      <group position={geoAnchorPos} userData={{ satelliteId: 'geo-nusantara' }}>
        <SpacecraftMesh
          kind="geo-nusantara"
          id="geo-nusantara"
          selected={selectedId === 'geo-nusantara'}
          hovered={hoveredId === 'geo-nusantara'}
        />
      </group>
      {/* Subtle equatorial nadir link down to Indonesia */}
      <lineSegments geometry={geoNadirLine}>
        <lineBasicMaterial
          color="#34d399"
          transparent
          opacity={selectedId === 'geo-nusantara' ? 0.72 : 0.28}
          depthWrite={false}
        />
      </lineSegments>
    </group>
  );
}
