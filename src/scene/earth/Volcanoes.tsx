import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  Quaternion,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three';
import { volcanoes } from '@/content/volcanoes';
import type { Volcano, VolcanoType } from '@/content/schema';
import { displayRadius } from '@/lib/profile/scale';
import { useEarth } from '@/store/earth';
import { NOISE } from './shaders';
import { live, prefersReducedMotion } from './live';
import { latLonToVector3 } from './Overlays';

const UP = new Vector3(0, 1, 0);

/** Build a sculpted 3D mountain geometry rotated from a cross-section profile with organic ridges & vertex colors. */
function buildVolcanoGeometry(type: VolcanoType, snowCap = false): BufferGeometry {
  let profile: Vector2[];
  if (type === 'stratovolcano') {
    profile = [
      new Vector2(0.0001, -0.0045),
      new Vector2(0.025, -0.0045),
      new Vector2(0.020, 0.002),
      new Vector2(0.013, 0.012),
      new Vector2(0.0075, 0.025),
      new Vector2(0.0046, 0.033),
      new Vector2(0.0036, 0.0325),
      new Vector2(0.0021, 0.025),
      new Vector2(0.0001, 0.024),
    ];
  } else if (type === 'shield') {
    profile = [
      new Vector2(0.0001, -0.0045),
      new Vector2(0.033, -0.0045),
      new Vector2(0.027, 0.0025),
      new Vector2(0.018, 0.009),
      new Vector2(0.009, 0.0145),
      new Vector2(0.0052, 0.0155),
      new Vector2(0.004, 0.011),
      new Vector2(0.0001, 0.0105),
    ];
  } else {
    // Caldera / supervolcano ring edifice + central resurgent dome
    profile = [
      new Vector2(0.0001, -0.0045),
      new Vector2(0.031, -0.0045),
      new Vector2(0.024, 0.005),
      new Vector2(0.0195, 0.0145),
      new Vector2(0.0165, 0.0165),
      new Vector2(0.013, 0.0055),
      new Vector2(0.007, 0.0045),
      new Vector2(0.0035, 0.0085),
      new Vector2(0.0001, 0.0095),
    ];
  }

  const radialSegs = 20;
  const lathe = new LatheGeometry(profile, radialSegs);
  const pos = lathe.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new Color();

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const ang = Math.atan2(z, x);

    // Subtle organic radial erosion flutes along the outer slopes (preserves axis integrity)
    if (r > 0.003 && y > -0.002) {
      const ridge =
        1 +
        0.11 * Math.sin(ang * 5 + y * 90) +
        0.065 * Math.cos(ang * 8 - y * 45) +
        (type === 'caldera' ? 0.07 * Math.sin(ang * 3 + 1.2) : 0);
      x *= ridge;
      z *= ridge;
      pos.setXYZ(i, x, y, z);
    }

    // Color zones by geology & altitude
    if (type === 'stratovolcano') {
      const craterInner = r < 0.0038 && y >= 0.0235;
      if (craterInner) {
        c.set('#9a3412');
      } else if (snowCap && y > 0.021 && r >= 0.0036) {
        c.set('#e2e8f0').lerp(new Color('#cbd5e1'), Math.sin(ang * 5) * 0.5 + 0.5);
      } else if (y > 0.024) {
        c.set('#6e5c52');
      } else if (y > 0.008) {
        c.set('#4c3f38');
      } else {
        c.set('#2c2521');
      }
    } else if (type === 'shield') {
      const craterInner = r < 0.0045 && y >= 0.01;
      if (craterInner) {
        c.set('#7c2d12');
      } else if (snowCap && y > 0.011 && r >= 0.0045) {
        c.set('#cbd5e1');
      } else if (y > 0.007) {
        c.set('#3f3b3a');
      } else {
        c.set('#272527');
      }
    } else {
      // Caldera rim & sunken moat & central dome
      const innerBasin = r < 0.0135 && y < 0.012;
      if (innerBasin) {
        c.set(r < 0.0045 ? '#57534e' : '#334155');
      } else if (y > 0.012) {
        c.set('#6b5b4e');
      } else {
        c.set('#362f2a');
      }
    }

    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  lathe.setAttribute('color', new BufferAttribute(colors, 3));
  lathe.computeVertexNormals();
  return lathe;
}

/** Build a normalized (y = 0..1) 3D Mantle Plume stalk + bulbous head (Morgan / Campbell-Griffiths thermal plume). */
function buildPlumeGeometry(isHotspot: boolean): BufferGeometry {
  const profile = isHotspot
    ? [
        new Vector2(0.001, 0.0),
        new Vector2(0.068, 0.0), // Broad D'' thermal root sitting on Outer Core
        new Vector2(0.042, 0.09),
        new Vector2(0.023, 0.25),
        new Vector2(0.019, 0.55), // Slender convective tail
        new Vector2(0.028, 0.74),
        new Vector2(0.064, 0.85), // Spreading mushroom plume head
        new Vector2(0.056, 0.94),
        new Vector2(0.018, 0.99), // Feeder neck piercing lithosphere
        new Vector2(0.001, 1.02),
      ]
    : [
        // Compact Subduction Mantle Wedge diapir & crustal feeder conduit
        new Vector2(0.001, 0.0),
        new Vector2(0.028, 0.05),
        new Vector2(0.034, 0.35),
        new Vector2(0.022, 0.72),
        new Vector2(0.014, 0.96),
        new Vector2(0.001, 1.02),
      ];

  const g = new LatheGeometry(profile, 16);
  g.computeVertexNormals();
  return g;
}

const PLUME_VERT = /* glsl */ `
varying vec3 vObj;
varying vec3 vNormalV;
varying float vY;
void main() {
  vY = clamp(position.y, 0.0, 1.0);
  vObj = position;
  vNormalV = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
}
`;

const PLUME_FRAG = /* glsl */ `
uniform float uTime, uOpacity, uIsHotspot, uSelected;
varying vec3 vObj;
varying vec3 vNormalV;
varying float vY;
${NOISE}
void main() {
  if (uOpacity < 0.02) discard;
  vec3 N = normalize(vNormalV);
  float rim = pow(1.0 - abs(N.z), 1.4);
  // Upward-rising convective magma veins from D'' core-mantle boundary
  float speed = uIsHotspot > 0.5 ? 0.55 : 0.35;
  float n1 = snoise(vec3(vObj.x * 38.0, vObj.y * 8.0 - uTime * speed, vObj.z * 38.0));
  float n2 = snoise(vec3(vObj.x * 75.0 + 3.1, vObj.y * 16.0 - uTime * (speed * 1.6), vObj.z * 75.0));
  float pulse = 0.5 + 0.5 * sin(vY * 14.0 - uTime * 2.2 + n1 * 2.5);

  vec3 colRoot = vec3(2.5, 1.6, 0.45);
  vec3 colHot = vec3(2.2, 0.62, 0.12);
  vec3 colSub = vec3(1.8, 0.25, 0.28);

  vec3 baseCol = uIsHotspot > 0.5
    ? mix(colRoot, colHot, smoothstep(0.0, 0.72, vY))
    : mix(vec3(1.5, 0.22, 0.35), colSub, smoothstep(0.0, 1.0, vY));

  vec3 finalCol = baseCol * (0.78 + 0.35 * pulse + 0.2 * n2);
  finalCol += vec3(0.45, 0.2, 0.05) * rim;
  if (uSelected > 0.5) finalCol *= 1.35;

  float edgeAlpha = mix(0.92, 0.42, rim);
  gl_FragColor = vec4(finalCol, uOpacity * edgeAlpha);
}
`;

type VolcanoTransform = {
  volcano: Volcano;
  normal: Vector3;
  pos: Vector3;
  quat: Quaternion;
  azimuth: number;
  craterOffsetY: number;
  phase: number;
};

function outerCrustCut(): number {
  const crust = live.list.find((l) => l.kind === 'interior' && l.index === 0 && l.opacity > 0.05);
  if (crust) return crust.cut;
  const s = useEarth.getState();
  return s.view === 'closed' ? 0 : s.view === 'wedge' ? (s.cutDeg * Math.PI) / 180 : Math.PI;
}

export function Volcanoes() {
  const showVolcanoes = useEarth((s) => s.overlays.volcanoes);
  const showPlumes = useEarth((s) => s.overlays.mantlePlumes);
  const scaleMode = useEarth((s) => s.scaleMode);
  const selectedId = useEarth((s) => s.selectedVolcanoId);
  const hoveredId = useEarth((s) => s.hoveredVolcanoId);
  const reduced = useMemo(prefersReducedMotion, []);

  const volcanoRootRef = useRef<Group>(null);
  const edificeRefs = useRef<(Group | null)[]>([]);
  const steamRefs = useRef<(Mesh | null)[]>([]);
  const plumeRefs = useRef<(Group | null)[]>([]);
  const rootPadRefs = useRef<(Mesh | null)[]>([]);

  // Sync clickable volcano group to `live.volcanoRoot` for Picker
  useEffect(() => {
    live.volcanoRoot = showVolcanoes ? volcanoRootRef.current : null;
    return () => {
      live.volcanoRoot = null;
    };
  }, [showVolcanoes]);

  const geos = useMemo(() => {
    return {
      strato: buildVolcanoGeometry('stratovolcano', false),
      stratoSnow: buildVolcanoGeometry('stratovolcano', true),
      shield: buildVolcanoGeometry('shield', false),
      shieldSnow: buildVolcanoGeometry('shield', true),
      caldera: buildVolcanoGeometry('caldera', false),
      hotspotPlume: buildPlumeGeometry(true),
      subductionPlume: buildPlumeGeometry(false),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  const transforms = useMemo<VolcanoTransform[]>(() => {
    return volcanoes.map((v, i) => {
      const normal = latLonToVector3(v.lat, v.lon, 1.0, new Vector3()).normalize();
      const pos = normal.clone().multiplyScalar(1.0);
      const quat = new Quaternion().setFromUnitVectors(UP, normal);
      const azimuth = Math.abs(Math.atan2(pos.x, pos.z));
      const craterOffsetY = v.volcanoType === 'stratovolcano' ? 0.0255 : v.volcanoType === 'shield' ? 0.0115 : 0.0065;
      return { volcano: v, normal, pos, quat, azimuth, craterOffsetY, phase: i * 1.37 };
    });
  }, []);

  // Create dedicated ShaderMaterials for hotspot vs subduction magma conduits
  const { plumeMatHotspot, plumeMatSubduction, plumeMatHighlight } = useMemo(() => {
    const mk = (isHotspot: number, selected: number) =>
      new ShaderMaterial({
        vertexShader: PLUME_VERT,
        fragmentShader: PLUME_FRAG,
        defines: { OCTAVES: 3 },
        transparent: true,
        depthWrite: true,
        side: DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0.92 },
          uIsHotspot: { value: isHotspot },
          uSelected: { value: selected },
        },
      });
    return {
      plumeMatHotspot: mk(1, 0),
      plumeMatSubduction: mk(0, 0),
      plumeMatHighlight: mk(1, 1),
    };
  }, []);

  useEffect(() => {
    return () => {
      plumeMatHotspot.dispose();
      plumeMatSubduction.dispose();
      plumeMatHighlight.dispose();
    };
  }, [plumeMatHotspot, plumeMatSubduction, plumeMatHighlight]);

  const rCmb = displayRadius(-2891, scaleMode);
  const rSurface = displayRadius(0, scaleMode);

  useFrame(() => {
    const s = useEarth.getState();
    const cut = outerCrustCut();
    const isExplode = s.view === 'explode';
    const t = live.time;

    plumeMatHotspot.uniforms.uTime.value = t;
    plumeMatSubduction.uniforms.uTime.value = t;
    plumeMatHighlight.uniforms.uTime.value = t;

    const plumeVis = s.overlays.mantlePlumes && !isExplode && !s.seismicMode;
    const plumeOpacityTarget = s.xrayMantle || cut > 0.05 ? 0.95 : 0;
    plumeMatHotspot.uniforms.uOpacity.value = plumeVis ? plumeOpacityTarget : 0;
    plumeMatSubduction.uniforms.uOpacity.value = plumeVis ? plumeOpacityTarget * 0.85 : 0;
    plumeMatHighlight.uniforms.uOpacity.value = plumeVis ? 1.0 : 0;

    transforms.forEach((tr, i) => {
      const grp = edificeRefs.current[i];
      if (grp) {
        // Hide surface volcano if that section of crust was carved out by wedge/half cut (unless explode stays on outer hemisphere)
        const carvedOut = cut > 0.002 && tr.azimuth < cut * 0.5 - 0.015;
        grp.visible = s.overlays.volcanoes && !carvedOut;
        const isSel = s.selectedVolcanoId === tr.volcano.id;
        const isHov = s.hoveredVolcanoId === tr.volcano.id;
        const pulseScale = isSel ? 1.32 : isHov ? 1.18 : 1.0;
        grp.scale.setScalar(pulseScale);
      }

      const steam = steamRefs.current[i];
      if (steam && grp?.visible) {
        const isSel = s.selectedVolcanoId === tr.volcano.id;
        const showSteam = tr.volcano.activeStatus === 'active' || isSel;
        steam.visible = showSteam && !reduced;
        if (steam.visible) {
          const cycle = ((t * 0.45 + tr.phase) % 1);
          steam.position.y = tr.craterOffsetY + 0.005 + cycle * 0.022;
          const sc = 0.7 + cycle * 1.4;
          steam.scale.set(sc, sc * 0.8, sc);
        }
      }

      const pGrp = plumeRefs.current[i];
      const pad = rootPadRefs.current[i];
      const showThisPlume = plumeVis && (s.xrayMantle || cut > 0.05);
      if (pGrp) {
        // When cut is active (and not X-Ray), prioritize hiding magma plumes on far back opposite hemisphere if unneeded, or keep inside cut + nearby; when X-Ray is ON, show all!
        pGrp.visible = showThisPlume;
      }
      if (pad) {
        pad.visible = showThisPlume && tr.volcano.hasMantlePlume;
      }
    });
  });

  return (
    <>
      {/* 3D Volcano Mountains on the Globe Surface */}
      <group ref={volcanoRootRef} visible={showVolcanoes}>
        {transforms.map((tr, i) => {
          const v = tr.volcano;
          const highSnow = v.elevationM >= 3650;
          const geo =
            v.volcanoType === 'stratovolcano'
              ? highSnow
                ? geos.stratoSnow
                : geos.strato
              : v.volcanoType === 'shield'
                ? highSnow
                  ? geos.shieldSnow
                  : geos.shield
                : geos.caldera;

          const isSel = selectedId === v.id;
          const isHov = hoveredId === v.id;
          const isLavaHot = v.activeStatus === 'active' || v.id === 'erta-ale' || v.id === 'kilauea' || v.id === 'erebus';

          const craterRadius = v.volcanoType === 'caldera' ? 0.011 : v.volcanoType === 'shield' ? 0.0038 : 0.0024;
          const craterColor: [number, number, number] = isLavaHot
            ? [2.6, 0.72, 0.14]
            : v.activeStatus === 'supervolcano'
              ? [0.45, 1.35, 1.65]
              : [1.4, 0.48, 0.12];

          return (
            <group
              key={v.id}
              ref={(el) => void (edificeRefs.current[i] = el)}
              position={tr.pos}
              quaternion={tr.quat}
              userData={{ volcanoId: v.id }}
            >
              {/* Main sculpted mountain mesh */}
              <mesh geometry={geo} userData={{ volcanoId: v.id }} renderOrder={8}>
                <meshStandardMaterial
                  vertexColors
                  roughness={0.86}
                  metalness={0.08}
                  emissive={isSel ? '#9a3412' : isHov ? '#431407' : '#000000'}
                  emissiveIntensity={isSel ? 0.45 : isHov ? 0.3 : 0}
                />
              </mesh>

              {/* Glowing summit crater / caldera pool */}
              <mesh position={[0, tr.craterOffsetY, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ volcanoId: v.id }} renderOrder={9}>
                <circleGeometry args={[craterRadius, 14]} />
                <meshBasicMaterial color={craterColor} toneMapped={false} />
              </mesh>

              {/* Subtle rising steam / thermal vapor puff for active craters */}
              <mesh
                ref={(el) => void (steamRefs.current[i] = el)}
                position={[0, tr.craterOffsetY + 0.01, 0]}
                userData={{ volcanoId: v.id }}
                renderOrder={10}
              >
                <sphereGeometry args={[0.0042, 8, 6]} />
                <meshBasicMaterial
                  color={isSel ? '#fde68a' : '#cbd5e1'}
                  transparent
                  opacity={0.28}
                  depthWrite={false}
                />
              </mesh>

              {/* Crisp selection / hover ground ring */}
              {(isSel || isHov) && (
                <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={11}>
                  <ringGeometry args={[0.032, 0.038, 28]} />
                  <meshBasicMaterial
                    color={isSel ? [2.8, 1.8, 0.4] : [1.8, 1.8, 1.8]}
                    toneMapped={false}
                    side={DoubleSide}
                    transparent
                    opacity={0.9}
                    depthTest={false}
                  />
                </mesh>
              )}
            </group>
          );
        })}
      </group>

      {/* 3D Subsurface Mantle Plumes (from D'' 2.891 km) & Subduction Magma Feeders */}
      {showPlumes && (
        <group visible={showPlumes}>
          {transforms.map((tr, i) => {
            const v = tr.volcano;
            const isSel = selectedId === v.id;
            const rBase = v.hasMantlePlume ? rCmb : displayRadius(-v.magmaDepthKm, scaleMode);
            const length = Math.max(0.04, rSurface - rBase);
            const basePos = tr.normal.clone().multiplyScalar(rBase);

            const mat = isSel
              ? plumeMatHighlight
              : v.hasMantlePlume
                ? plumeMatHotspot
                : plumeMatSubduction;

            return (
              <group key={`plume-${v.id}`}>
                <group
                  ref={(el) => void (plumeRefs.current[i] = el)}
                  position={basePos}
                  quaternion={tr.quat}
                  scale={[isSel ? 1.35 : 1, length, isSel ? 1.35 : 1]}
                >
                  <mesh
                    geometry={v.hasMantlePlume ? geos.hotspotPlume : geos.subductionPlume}
                    material={mat}
                    renderOrder={5}
                  />
                </group>

                {/* Glowing D'' Core-Mantle Boundary root anchor pad for true Mantle Plumes */}
                {v.hasMantlePlume && (
                  <mesh
                    ref={(el) => void (rootPadRefs.current[i] = el)}
                    position={tr.normal.clone().multiplyScalar(rCmb + 0.003)}
                    quaternion={tr.quat}
                    renderOrder={6}
                  >
                    <cylinderGeometry args={[0.038, 0.048, 0.006, 16]} />
                    <meshBasicMaterial
                      color={isSel ? [3.0, 1.9, 0.5] : [2.2, 1.1, 0.2]}
                      toneMapped={false}
                      transparent
                      opacity={0.85}
                      blending={AdditiveBlending}
                      depthWrite={false}
                    />
                  </mesh>
                )}
              </group>
            );
          })}
        </group>
      )}
    </>
  );
}
