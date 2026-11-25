import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DodecahedronGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineLoop,
  MathUtils,
  Matrix4,
  Mesh,
  Quaternion,
  RingGeometry,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import { celestialBodies, getEclipticFrame, MOON_ORBIT_SCENE_R } from '@/content/solarSystem';
import { analyzeMoonPhase, moonOrbitAngleFromPhaseDeg, phaseDegFromMoonOrbitAngle } from '@/lib/cosmos/eclipse';
import { useEarth } from '@/store/earth';
import { NOISE } from './shaders';
import { live, prefersReducedMotion } from './live';

const SPACE_DOME_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const SPACE_DOME_FRAG = /* glsl */ `
varying vec3 vDir;
${NOISE}
void main() {
  // Subtle natural Milky Way galactic plane tilted across sky (no garish neon purple slop)
  vec3 galNormal = normalize(vec3(0.42, 0.76, -0.49));
  float galLat = dot(vDir, galNormal);
  float band = exp(-abs(galLat) * 9.5);
  float n1 = fbm(vDir * 3.8 + vec3(1.2, 4.5, -2.1));
  float dustLane = smoothstep(-0.15, 0.35, snoise(vDir * 8.5 + vec3(0.4, -3.1, 2.7)));
  float coreGlow = smoothstep(-0.2, 0.9, dot(vDir, normalize(vec3(-0.7, -0.2, -0.68))));

  vec3 voidCol = vec3(0.008, 0.012, 0.024);
  vec3 milkyCol = mix(vec3(0.032, 0.048, 0.088), vec3(0.082, 0.095, 0.135), coreGlow);
  vec3 col = mix(voidCol, milkyCol, band * (0.45 + 0.55 * n1) * (1.0 - 0.52 * dustLane * exp(-abs(galLat) * 18.0)));

  // Fine unresolved pinpoint dust stars
  float sparkle = pow(max(0.0, snoise(vDir * 140.0)), 14.0) * (0.4 + 0.6 * band);
  col += vec3(0.75, 0.85, 1.0) * sparkle * 0.45;
  gl_FragColor = vec4(col, 1.0);
}
`;

const SUN_VERT = /* glsl */ `
varying vec3 vObj;
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vObj = normalize(position);
  vNormalW = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const SUN_FRAG = /* glsl */ `
uniform float uTime;
varying vec3 vObj;
varying vec3 vNormalW;
varying vec3 vWorld;
${NOISE}
void main() {
  vec3 V = normalize(cameraPosition - vWorld);
  float ndv = max(dot(normalize(vNormalW), V), 0.0);
  vec3 q = vObj * 4.8 + vec3(uTime * 0.04, -uTime * 0.03, uTime * 0.025);
  float gran = fbm(q * 2.4);
  float cells = abs(snoise(q * 6.5));
  float spot = smoothstep(0.55, 0.78, snoise(vObj * 3.1 + vec3(2.0, uTime * 0.01, 0.0)));

  vec3 colCore = vec3(2.8, 2.15, 0.95);
  vec3 colWarm = vec3(2.2, 0.95, 0.22);
  vec3 colSpot = vec3(0.85, 0.22, 0.04);

  vec3 col = mix(colWarm, colCore, smoothstep(-0.3, 0.6, gran + 0.35 * cells));
  col = mix(col, colSpot, spot * 0.65);
  // Solar limb darkening + edge rim fire
  float limb = pow(ndv, 0.45);
  col = mix(vec3(1.85, 0.55, 0.12), col, limb);
  gl_FragColor = vec4(col, 1.0);
}
`;

const CORONA_FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uSunCenter;
uniform float uSunRadius;
varying vec3 vObj;
varying vec3 vNormalW;
varying vec3 vWorld;
${NOISE}
void main() {
  vec3 V = normalize(cameraPosition - vWorld);
  float fres = pow(1.0 - abs(dot(normalize(vNormalW), V)), 2.2);
  float rays = 0.75 + 0.25 * snoise(vObj * 5.0 + vec3(0.0, uTime * 0.08, uTime * 0.05));
  float edge = pow(abs(dot(normalize(vNormalW), V)), 1.6);
  float alpha = edge * 0.48 * rays * (0.65 + 0.35 * fres);
  vec3 col = mix(vec3(1.4, 0.48, 0.12), vec3(2.4, 1.6, 0.7), edge);
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.75));
}
`;

const PLANET_VERT = /* glsl */ `
varying vec3 vObj;
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vObj = normalize(position);
  vNormalW = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

/** Unified procedural surface + true radial solar illumination + Moon eclipse copper-red umbra shader. */
const PLANET_FRAG = /* glsl */ `
uniform int uKind; // 0:rocky/moon, 1:venus, 2:mars, 3:jupiter, 4:saturn, 5:uranus, 6:neptune
uniform vec3 uSunPos;
uniform float uTime, uHighlight, uLunarEclipse;
varying vec3 vObj;
varying vec3 vNormalW;
varying vec3 vWorld;
${NOISE}
void main() {
  vec3 N = normalize(vNormalW);
  vec3 L = normalize(uSunPos - vWorld);
  vec3 V = normalize(cameraPosition - vWorld);
  float ndl = dot(N, L);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);

  vec3 albedo = vec3(0.5);
  float sharpness = 0.25;
  vec3 rimCol = vec3(0.0);

  if (uKind == 0) {
    // Moon & Mercury: dark maria basins + crisp highland regolith + impact craters
    float maria = smoothstep(-0.1, 0.35, fbm(vObj * 2.2 + vec3(1.4, -0.7, 0.9)));
    float crater = abs(snoise(vObj * 14.0)) * 0.5 + abs(snoise(vObj * 32.0)) * 0.25;
    albedo = mix(vec3(0.28, 0.29, 0.32), vec3(0.62, 0.63, 0.65), maria);
    albedo *= 0.82 + 0.32 * crater;
    sharpness = 0.08;
  } else if (uKind == 1) {
    // Venus: thick creamy-gold super-rotating sulfuric cloud bands
    float lat = vObj.y;
    float swirl = fbm(vec3(vObj.x * 2.2, lat * 6.0 + snoise(vObj * 3.0 + uTime * 0.02), vObj.z * 2.2));
    albedo = mix(vec3(0.76, 0.58, 0.32), vec3(0.95, 0.86, 0.64), swirl * 0.5 + 0.5);
    rimCol = vec3(0.95, 0.78, 0.42) * 0.5;
  } else if (uKind == 2) {
    // Mars: hematite deserts, dark basalt regions & white polar CO2 ice caps
    float rock = fbm(vObj * 3.5 + vec3(2.1, 0.4, -1.5));
    albedo = mix(vec3(0.36, 0.16, 0.1), vec3(0.82, 0.35, 0.16), smoothstep(-0.35, 0.45, rock));
    float ice = smoothstep(0.76, 0.88, abs(vObj.y) + 0.05 * snoise(vObj * 8.0));
    albedo = mix(albedo, vec3(0.92, 0.94, 0.97), ice);
    rimCol = vec3(0.95, 0.55, 0.35) * 0.35;
    sharpness = 0.14;
  } else if (uKind == 3) {
    // Jupiter: alternating zonal ammonia belts + Great Red Spot
    float warp = snoise(vObj * 4.5) * 0.12 + fbm(vObj * 9.0) * 0.04;
    float bands = 0.5 + 0.5 * sin((vObj.y + warp) * 26.0);
    vec3 zone = vec3(0.88, 0.8, 0.68);
    vec3 belt = mix(vec3(0.72, 0.42, 0.24), vec3(0.55, 0.34, 0.22), snoise(vObj * 7.0) * 0.5 + 0.5);
    albedo = mix(belt, zone, smoothstep(0.2, 0.82, bands));
    // Great Red Spot near -22 deg S
    vec3 grsPos = normalize(vec3(0.92, -0.37, 0.12));
    float dGrs = length((vObj - grsPos) * vec3(1.0, 1.85, 1.0));
    float grs = smoothstep(0.24, 0.1, dGrs);
    albedo = mix(albedo, vec3(0.82, 0.28, 0.15), grs * 0.9);
    rimCol = vec3(0.85, 0.72, 0.55) * 0.22;
  } else if (uKind == 4) {
    // Saturn: subtle butterscotch golden bands
    float bands = 0.5 + 0.5 * sin(vObj.y * 22.0 + snoise(vObj * 4.0) * 0.25);
    albedo = mix(vec3(0.74, 0.64, 0.44), vec3(0.91, 0.84, 0.64), bands);
    rimCol = vec3(0.9, 0.82, 0.6) * 0.25;
  } else if (uKind == 5) {
    // Uranus: serene glacier cyan
    float bands = 0.5 + 0.5 * sin(vObj.y * 12.0);
    albedo = mix(vec3(0.45, 0.8, 0.88), vec3(0.66, 0.92, 0.96), bands);
    rimCol = vec3(0.5, 0.9, 0.98) * 0.4;
  } else {
    // Neptune: deep azure-cobalt methane streaks
    float bands = 0.5 + 0.5 * sin(vObj.y * 18.0 + snoise(vObj * 6.0) * 0.4);
    albedo = mix(vec3(0.11, 0.26, 0.68), vec3(0.24, 0.48, 0.92), bands);
    float storm = smoothstep(0.65, 0.85, snoise(vObj * 5.0));
    albedo = mix(albedo, vec3(0.7, 0.85, 1.0), storm * 0.35);
    rimCol = vec3(0.3, 0.6, 1.0) * 0.5;
  }

  float day = smoothstep(-0.06, sharpness, ndl);
  vec3 col = albedo * (0.04 + 1.18 * day);
  if (uKind == 0 && uLunarEclipse > 0.01) {
    // Copper-red Blood Moon refraction through Earth's atmosphere into umbra cone
    vec3 bloodCol = albedo * vec3(1.12, 0.28, 0.12) * 0.65;
    col = mix(col, bloodCol, clamp(uLunarEclipse * day, 0.0, 0.94));
  }
  col += rimCol * fres * (0.18 + 0.82 * day);
  col += albedo * 0.35 * uHighlight;
  gl_FragColor = vec4(col, 1.0);
}
`;

const TIDAL_VERT = /* glsl */ `
uniform vec3 uMoonDir;
uniform vec3 uSunDir;
varying vec3 vNormalW;
varying vec3 vWorld;
varying float vTide;
void main() {
  vec3 N = normalize(position);
  float p2Moon = 1.5 * pow(dot(N, normalize(uMoonDir)), 2.0) - 0.5;
  float p2Sun  = 1.5 * pow(dot(N, normalize(uSunDir)), 2.0) - 0.5;
  float tide = 0.69 * p2Moon + 0.31 * p2Sun;
  vTide = tide;
  vec3 displaced = N * (1.032 + tide * 0.072);
  vNormalW = normalize((modelMatrix * vec4(N, 0.0)).xyz);
  vec4 w = modelMatrix * vec4(displaced, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const TIDAL_FRAG = /* glsl */ `
varying vec3 vNormalW;
varying vec3 vWorld;
varying float vTide;
void main() {
  vec3 V = normalize(cameraPosition - vWorld);
  float rim = pow(1.0 - max(dot(normalize(vNormalW), V), 0.0), 1.8);
  float crest = smoothstep(0.05, 0.85, vTide);
  vec3 lowCol = vec3(0.08, 0.35, 0.62);
  vec3 highCol = vec3(0.22, 0.78, 0.98);
  vec3 col = mix(lowCol, highCol, crest);
  float alpha = mix(0.07, 0.42, crest) + rim * (0.12 + 0.25 * crest);
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.65));
}
`;

const ECLIPSE_SPOT_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const ECLIPSE_SPOT_FRAG = /* glsl */ `
uniform float uStrength;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float umbra = 1.0 - smoothstep(0.18, 0.42, d);
  float penumbra = 1.0 - smoothstep(0.32, 1.0, d);
  vec3 col = mix(vec3(0.18, 0.08, 0.02), vec3(0.01, 0.01, 0.02), umbra);
  float alpha = (penumbra * 0.58 + umbra * 0.42) * uStrength;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
}
`;

const RING_VERT = /* glsl */ `
varying vec3 vLocal;
varying vec3 vWorld;
void main() {
  vLocal = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

/** Saturn / Uranus translucent radial ring shader with Cassini gap + real planet shadow! */
const RING_FRAG = /* glsl */ `
uniform float uInner, uOuter, uBodyRadius, uIsSaturn;
uniform vec3 uPlanetPos, uSunPos;
varying vec3 vLocal;
varying vec3 vWorld;
void main() {
  float r = length(vLocal.xy);
  float t = clamp((r - uInner) / (uOuter - uInner), 0.0, 1.0);

  // Fine radial ringlet structure
  float ringlets = 0.65 + 0.35 * sin(t * 95.0) * sin(t * 37.0 + 1.1);
  float density = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.92, 1.0, t));

  vec3 col = uIsSaturn > 0.5
    ? mix(vec3(0.62, 0.54, 0.42), vec3(0.88, 0.81, 0.67), smoothstep(0.2, 0.8, t))
    : vec3(0.45, 0.55, 0.62);

  if (uIsSaturn > 0.5) {
    // Inner C ring dimmer
    density *= mix(0.32, 0.92, smoothstep(0.12, 0.3, t));
    // Prominent Cassini Division gap around t = 0.63..0.70
    float cassini = 1.0 - 0.92 * exp(-pow((t - 0.66) / 0.025, 2.0));
    density *= cassini;
  } else {
    density *= 0.28 * (0.5 + 0.5 * sin(t * 60.0));
  }

  // Analytic shadow cast by parent planet sphere onto rings
  vec3 toSun = normalize(uSunPos - uPlanetPos);
  vec3 rel = vWorld - uPlanetPos;
  float proj = dot(rel, toSun);
  float perpDist = length(rel - toSun * proj);
  float shadow = proj < 0.0 ? smoothstep(uBodyRadius * 0.92, uBodyRadius * 1.06, perpDist) : 1.0;

  vec3 finalCol = col * (0.75 + 0.35 * ringlets) * (0.06 + 0.98 * shadow);
  gl_FragColor = vec4(finalCol, clamp(density * (0.65 + 0.35 * ringlets), 0.0, 0.94));
}
`;

function createOrbitLineGeometry(radius: number, segs = 180): BufferGeometry {
  const pts = new Float32Array(segs * 3);
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    pts[i * 3] = Math.cos(a) * radius;
    pts[i * 3 + 1] = 0;
    pts[i * 3 + 2] = Math.sin(a) * radius;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pts, 3));
  return g;
}

const KIND_MAP: Record<string, number> = {
  mercury: 0,
  moon: 0,
  venus: 1,
  mars: 2,
  jupiter: 3,
  saturn: 4,
  uranus: 5,
  neptune: 6,
};

export function SolarSystem() {
  const showSolar = useEarth((s) => s.overlays.solarSystem);
  const showTides = useEarth((s) => s.overlays.tides);
  const moonPhaseDeg = useEarth((s) => s.moonPhaseDeg);
  const view = useEarth((s) => s.view);
  const reduced = useMemo(prefersReducedMotion, []);

  const cosmosRootRef = useRef<Group>(null);
  const bodyRefs = useRef<Map<string, Group>>(new Map());
  const spinRefs = useRef<Map<string, Mesh>>(new Map());
  const solarSpotRef = useRef<Mesh>(null);
  const simTimeRef = useRef(0);

  // Orthonormal ecliptic plane matching Earth's natural axial obliquity relative to `live.sun`
  const frame = useMemo(() => getEclipticFrame(live.sun), []);

  // Register clickable cosmos group for EarthScene Picker
  useEffect(() => {
    live.cosmosRoot = showSolar ? cosmosRootRef.current : null;
    return () => {
      live.cosmosRoot = null;
    };
  }, [showSolar]);

  // Pre-build shared high-res sphere, sky dome, and rings
  const {
    skyGeo,
    skyMat,
    sphereGeo,
    ringSaturnGeo,
    ringUranusGeo,
    sunMat,
    coronaMat,
    planetMats,
    saturnRingMat,
    uranusRingMat,
    orbitMat,
    tidalMat,
    solarSpotMat,
    solarSpotPos,
    solarSpotQuat,
  } =
    useMemo(() => {
      const skyG = new SphereGeometry(360, 48, 32);
      const skyM = new ShaderMaterial({
        vertexShader: SPACE_DOME_VERT,
        fragmentShader: SPACE_DOME_FRAG,
        defines: { OCTAVES: 4 },
        side: BackSide,
        depthWrite: false,
      });

      const sphG = new SphereGeometry(1, 56, 32);
      const rSatG = new RingGeometry(1.72, 3.18, 96);
      const rUraG = new RingGeometry(1.18, 1.56, 72);

      const sunM = new ShaderMaterial({
        vertexShader: SUN_VERT,
        fragmentShader: SUN_FRAG,
        defines: { OCTAVES: 4 },
        uniforms: { uTime: { value: 0 } },
      });

      const corM = new ShaderMaterial({
        vertexShader: SUN_VERT,
        fragmentShader: CORONA_FRAG,
        defines: { OCTAVES: 3 },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: BackSide,
        uniforms: {
          uTime: { value: 0 },
          uSunCenter: { value: frame.sunPos },
          uSunRadius: { value: 3.1 },
        },
      });

      const pMats = new Map<string, ShaderMaterial>();
      for (const b of celestialBodies) {
        if (b.id === 'sun' || b.id === 'earth') continue;
        pMats.set(
          b.id,
          new ShaderMaterial({
            vertexShader: PLANET_VERT,
            fragmentShader: PLANET_FRAG,
            defines: { OCTAVES: 4 },
            uniforms: {
              uKind: { value: KIND_MAP[b.id] ?? 0 },
              uSunPos: { value: frame.sunPos },
              uTime: { value: 0 },
              uHighlight: { value: 0 },
              uLunarEclipse: { value: 0 },
            },
          }),
        );
      }

      const satRM = new ShaderMaterial({
        vertexShader: RING_VERT,
        fragmentShader: RING_FRAG,
        transparent: true,
        side: DoubleSide,
        depthWrite: false,
        uniforms: {
          uInner: { value: 1.72 },
          uOuter: { value: 3.18 },
          uBodyRadius: { value: 1.38 },
          uIsSaturn: { value: 1.0 },
          uPlanetPos: { value: new Vector3() },
          uSunPos: { value: frame.sunPos },
        },
      });

      const uraRM = new ShaderMaterial({
        vertexShader: RING_VERT,
        fragmentShader: RING_FRAG,
        transparent: true,
        side: DoubleSide,
        depthWrite: false,
        uniforms: {
          uInner: { value: 1.18 },
          uOuter: { value: 1.56 },
          uBodyRadius: { value: 0.72 },
          uIsSaturn: { value: 0.0 },
          uPlanetPos: { value: new Vector3() },
          uSunPos: { value: frame.sunPos },
        },
      });

      const orbM = new LineBasicMaterial({
        color: '#64748b',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });

      const tidM = new ShaderMaterial({
        vertexShader: TIDAL_VERT,
        fragmentShader: TIDAL_FRAG,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        uniforms: {
          uMoonDir: { value: new Vector3(1, 0, 0) },
          uSunDir: { value: live.sun.clone().normalize() },
        },
      });

      const spotM = new ShaderMaterial({
        vertexShader: ECLIPSE_SPOT_VERT,
        fragmentShader: ECLIPSE_SPOT_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uStrength: { value: 0 },
        },
      });

      const spotPos = live.sun.clone().normalize().multiplyScalar(1.012);
      const spotQuat = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), live.sun.clone().normalize());

      return {
        skyGeo: skyG,
        skyMat: skyM,
        sphereGeo: sphG,
        ringSaturnGeo: rSatG,
        ringUranusGeo: rUraG,
        sunMat: sunM,
        coronaMat: corM,
        planetMats: pMats,
        saturnRingMat: satRM,
        uranusRingMat: uraRM,
        orbitMat: orbM,
        tidalMat: tidM,
        solarSpotMat: spotM,
        solarSpotPos: spotPos,
        solarSpotQuat: spotQuat,
      };
    }, [frame.sunPos]);

  useEffect(() => {
    return () => {
      skyGeo.dispose();
      skyMat.dispose();
      sphereGeo.dispose();
      ringSaturnGeo.dispose();
      ringUranusGeo.dispose();
      sunMat.dispose();
      coronaMat.dispose();
      planetMats.forEach((m) => m.dispose());
      saturnRingMat.dispose();
      uranusRingMat.dispose();
      orbitMat.dispose();
      tidalMat.dispose();
      solarSpotMat.dispose();
    };
  }, [
    skyGeo,
    skyMat,
    sphereGeo,
    ringSaturnGeo,
    ringUranusGeo,
    sunMat,
    coronaMat,
    planetMats,
    saturnRingMat,
    uranusRingMat,
    orbitMat,
    tidalMat,
    solarSpotMat,
  ]);

  // Build Heliocentric & Moon orbit line primitives
  const { eclipticQuat, orbitGeos, moonOrbitObj } = useMemo(() => {
    const basis = new Matrix4().makeBasis(frame.eX, frame.eY, frame.eZ);
    const quat = new Quaternion().setFromRotationMatrix(basis);
    const geos = new Map<string, LineLoop>();
    for (const b of celestialBodies) {
      if (b.id === 'sun' || b.id === 'moon') continue;
      const g = createOrbitLineGeometry(b.orbitRadiusScene, b.orbitRadiusScene > 80 ? 240 : 160);
      const l = new LineLoop(g, orbitMat);
      geos.set(b.id, l);
    }
    const moonG = createOrbitLineGeometry(MOON_ORBIT_SCENE_R, 128);
    const moonL = new LineLoop(moonG, orbitMat);
    return { eclipticQuat: quat, orbitGeos: geos, moonOrbitObj: moonL };
  }, [frame, orbitMat]);

  // Main-belt Asteroids (between Mars 54 and Jupiter 86 -> 61..73 scene units)
  const asteroidRef = useRef<InstancedMesh>(null);
  const { asteroidGeo, asteroids } = useMemo(() => {
    const g = new DodecahedronGeometry(1, 0);
    const list: { r: number; angle: number; y: number; scale: number; speed: number }[] = [];
    for (let i = 0; i < 420; i++) {
      // Deterministic pseudo-random distribution so snapshots remain crisp & reproducible
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = seed1 - Math.floor(seed1);
      const seed2 = Math.sin(i * 78.233) * 19341.123;
      const r2 = seed2 - Math.floor(seed2);
      const seed3 = Math.sin(i * 45.164) * 91823.456;
      const r3 = seed3 - Math.floor(seed3);

      list.push({
        r: 62.0 + r1 * 11.5,
        angle: r2 * Math.PI * 2,
        y: (r3 - 0.5) * 2.6,
        scale: 0.045 + r1 * 0.095,
        speed: 0.005 + (1 - r1) * 0.002,
      });
    }
    return { asteroidGeo: g, asteroids: list };
  }, []);

  useEffect(() => {
    return () => asteroidGeo.dispose();
  }, [asteroidGeo]);

  const asteroidMat = useMemo(() => {
    const dummy = new Matrix4();
    const pos = new Vector3();
    return { dummy, pos };
  }, []);

  // Tmp vector for orbital calculations
  const tmpVec = useMemo(() => new Vector3(), []);

  useFrame((state, rawDt) => {
    const s = useEarth.getState();
    const dt = Math.min(rawDt, 0.05);
    const orbitPlaying = s.overlays.solarSystem && !s.orbitPaused && !reduced;

    if (orbitPlaying) {
      simTimeRef.current += dt;
    }
    const t = simTimeRef.current;

    sunMat.uniforms.uTime.value = live.time;
    coronaMat.uniforms.uTime.value = live.time;

    // Fade orbital lines cleanly
    const orbTarget = s.overlays.solarSystem && s.overlays.orbitLines && view !== 'explode' ? 0.36 : 0;
    orbitMat.opacity += (orbTarget - orbitMat.opacity) * Math.min(1, dt * 6);

    // Register Sun world pos
    live.cosmosPos.set('sun', frame.sunPos);
    live.cosmosPos.set('earth', tmpVec.set(0, 0, 0).clone());

    for (const b of celestialBodies) {
      if (b.id === 'sun' || b.id === 'earth') continue;

      const mat = planetMats.get(b.id);
      if (mat) {
        mat.uniforms.uTime.value = live.time;
        const hi = s.selectedCosmosId === b.id ? 1 : s.hoveredCosmosId === b.id ? 0.55 : 0;
        mat.uniforms.uHighlight.value += (hi - mat.uniforms.uHighlight.value) * Math.min(1, dt * 8);
      }

      const grp = bodyRefs.current.get(b.id);
      if (!grp) continue;

      const angle =
        b.id === 'moon' && s.moonPhaseDeg !== null
          ? moonOrbitAngleFromPhaseDeg(s.moonPhaseDeg)
          : b.initialPhaseRad + t * b.orbitSpeed;
      if (b.id === 'moon') {
        const effPhaseDeg = s.moonPhaseDeg !== null ? s.moonPhaseDeg : phaseDegFromMoonOrbitAngle(angle);
        const eclipseInfo = analyzeMoonPhase(effPhaseDeg);

        // Moon orbits around Earth (0,0,0); nodes align at 0 deg & 180 deg when sin(angle) === 0
        const mx = Math.cos(angle) * MOON_ORBIT_SCENE_R;
        const mz = Math.sin(angle) * MOON_ORBIT_SCENE_R;
        const my = Math.sin(angle * 1.0) * (MOON_ORBIT_SCENE_R * 0.09); // ~5.14 deg inclination
        tmpVec
          .set(0, 0, 0)
          .addScaledVector(frame.eZ, mx)
          .addScaledVector(frame.eX, mz)
          .addScaledVector(frame.eY, my);
        grp.position.copy(tmpVec);

        if (mat) {
          mat.uniforms.uLunarEclipse.value = eclipseInfo.lunarEclipseStrength;
        }
        (tidalMat.uniforms.uMoonDir.value as Vector3).copy(tmpVec).normalize();
        if (solarSpotRef.current) {
          solarSpotRef.current.visible = eclipseInfo.solarEclipseStrength > 0.04;
          solarSpotMat.uniforms.uStrength.value = eclipseInfo.solarEclipseStrength;
          const spotScale = 0.42 + eclipseInfo.solarEclipseStrength * 0.22;
          solarSpotRef.current.scale.set(spotScale, spotScale, 1);
        }
      } else {
        // Planets orbit Sun `frame.sunPos` in the ecliptic plane [eX, eZ]
        tmpVec
          .copy(frame.sunPos)
          .addScaledVector(frame.eZ, Math.cos(angle) * b.orbitRadiusScene)
          .addScaledVector(frame.eX, Math.sin(angle) * b.orbitRadiusScene);
        grp.position.copy(tmpVec);
      }

      live.cosmosPos.set(b.id, grp.position.clone());

      // Spin planet smoothly
      const spinMesh = spinRefs.current.get(b.id);
      if (spinMesh && !reduced) {
        const sign = b.rotationPeriodHours < 0 ? -1 : 1;
        spinMesh.rotation.y += sign * dt * 0.12;
      }

      if (b.id === 'saturn') {
        (saturnRingMat.uniforms.uPlanetPos.value as Vector3).copy(grp.position);
      }
      if (b.id === 'uranus') {
        (uranusRingMat.uniforms.uPlanetPos.value as Vector3).copy(grp.position);
      }
    }

    // Update asteroid belt instances smoothly around `frame.sunPos` (visible in Solar System / wide view)
    if (asteroidRef.current) {
      const showAsteroids =
        s.overlays.solarSystem && (state.camera.position.length() > 10 || s.overlays.orbitLines || s.solarPanelOpen);
      asteroidRef.current.visible = showAsteroids;
      if (showAsteroids) {
        asteroids.forEach((ast, idx) => {
          const ang = ast.angle + t * ast.speed;
          asteroidMat.pos
            .copy(frame.sunPos)
            .addScaledVector(frame.eZ, Math.cos(ang) * ast.r)
            .addScaledVector(frame.eX, Math.sin(ang) * ast.r)
            .addScaledVector(frame.eY, ast.y);
          asteroidMat.dummy.makeTranslation(asteroidMat.pos.x, asteroidMat.pos.y, asteroidMat.pos.z);
          asteroidMat.dummy.scale(tmpVec.set(ast.scale, ast.scale * 0.72, ast.scale * 0.85));
          asteroidRef.current!.setMatrixAt(idx, asteroidMat.dummy);
        });
        asteroidRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  if (!showSolar) return null;

  return (
    <>
      {/* Subtle natural Milky Way Deep Space Backdrop */}
      <mesh geometry={skyGeo} material={skyMat} frustumCulled={false} renderOrder={-10} />

      <group ref={cosmosRootRef}>
        {/* Sun at S = live.sun * 42 */}
        <group position={frame.sunPos} userData={{ bodyId: 'sun' }}>
          <mesh geometry={sphereGeo} scale={3.1} material={sunMat} userData={{ bodyId: 'sun' }} />
          <mesh geometry={sphereGeo} scale={6.8} material={coronaMat} raycast={() => null} />
          {/* Gentle Sun point light illuminating Asteroids & small details */}
          <pointLight intensity={1.9} distance={260} decay={0} color="#fff7ed" />
        </group>

        {/* All 8 Solar System Planets (except Earth) + Moon */}
        {celestialBodies.map((b) => {
          if (b.id === 'sun' || b.id === 'earth') return null;
          const mat = planetMats.get(b.id)!;
          const tiltRad = MathUtils.degToRad(b.axialTiltDeg);
          // Invisible forgiving click hitbox minimum 0.42 so far/small worlds (Mercury, Mars, Moon) are easy to click
          const hitRadius = Math.max(b.sceneRadius, 0.42);

          return (
            <group
              key={b.id}
              ref={(el) => {
                if (el) bodyRefs.current.set(b.id, el);
                else bodyRefs.current.delete(b.id);
              }}
              userData={{ bodyId: b.id }}
            >
              {/* Axial Tilt Group */}
              <group rotation={[tiltRad, 0, 0]}>
                <mesh
                  ref={(el) => {
                    if (el) spinRefs.current.set(b.id, el);
                    else spinRefs.current.delete(b.id);
                  }}
                  geometry={sphereGeo}
                  scale={b.sceneRadius}
                  material={mat}
                  userData={{ bodyId: b.id }}
                />

                {b.id === 'saturn' && (
                  <mesh
                    geometry={ringSaturnGeo}
                    rotation={[Math.PI / 2, 0, 0]}
                    material={saturnRingMat}
                    userData={{ bodyId: 'saturn' }}
                  />
                )}

                {b.id === 'uranus' && (
                  <mesh
                    geometry={ringUranusGeo}
                    rotation={[Math.PI / 2, 0, 0]}
                    material={uranusRingMat}
                    userData={{ bodyId: 'uranus' }}
                  />
                )}

                {/* Tiny iconic Galilean moons around Jupiter */}
                {b.id === 'jupiter' && (
                  <>
                    <mesh position={[2.2, 0.05, 0.4]}>
                      <sphereGeometry args={[0.055, 8, 6]} />
                      <meshBasicMaterial color="#fde68a" />
                    </mesh>
                    <mesh position={[-2.6, -0.04, 1.1]}>
                      <sphereGeometry args={[0.048, 8, 6]} />
                      <meshBasicMaterial color="#e2e8f0" />
                    </mesh>
                    <mesh position={[1.4, 0.08, -3.1]}>
                      <sphereGeometry args={[0.07, 8, 6]} />
                      <meshBasicMaterial color="#cbd5e1" />
                    </mesh>
                  </>
                )}
              </group>

              {/* Forgiving invisible click target sphere for small bodies */}
              {b.sceneRadius < 0.42 && (
                <mesh geometry={sphereGeo} scale={hitRadius} userData={{ bodyId: b.id }}>
                  <meshBasicMaterial transparent opacity={0} depthWrite={false} />
                </mesh>
              )}
            </group>
          );
        })}

        {/* Main Asteroid Belt between Mars & Jupiter */}
        <instancedMesh ref={asteroidRef} args={[asteroidGeo, undefined, asteroids.length]} frustumCulled={false}>
          <meshStandardMaterial color={new Color('#78716c')} roughness={0.95} metalness={0.15} />
        </instancedMesh>

        {/* Heliocentric Orbit Guide Lines centered on Sun S in [eX, eY, eZ] ecliptic frame */}
        <group position={frame.sunPos} quaternion={eclipticQuat}>
          {[...orbitGeos.entries()].map(([id, lineObj]) => (
            <primitive key={`orb-${id}`} object={lineObj} />
          ))}
        </group>

        {/* Earth's Moon Orbit Guide Line centered at (0,0,0) slightly tilted 5.14 deg */}
        <group quaternion={eclipticQuat}>
          <group rotation={[MathUtils.degToRad(5.14), 0, 0]}>
            <primitive object={moonOrbitObj} />
          </group>
        </group>

        {/* Solar Eclipse Umbra Shadow Spot projected on Earth's sunlit hemisphere */}
        <mesh ref={solarSpotRef} position={solarSpotPos} quaternion={solarSpotQuat} visible={false} renderOrder={4}>
          <circleGeometry args={[1, 32]} />
          <primitive object={solarSpotMat} attach="material" />
        </mesh>

        {/* 3D Ocean Tidal Bulge Ellipsoid responding to Moon & Sun vector potential */}
        {(showTides || moonPhaseDeg !== null) && view === 'closed' && (
          <mesh geometry={sphereGeo} material={tidalMat} raycast={() => null} renderOrder={3} />
        )}
      </group>
    </>
  );
}
