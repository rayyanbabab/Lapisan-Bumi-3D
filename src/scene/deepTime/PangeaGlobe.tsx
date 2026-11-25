import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Color, Group, MathUtils, Mesh, Vector3 } from 'three';
import { deepTimeEpochs } from '@/content/deepTime';
import type { DeepTimePlatePose } from '@/content/schema';

function latLonToVec(latDeg: number, lonDeg: number, radius = 1): Vector3 {
  const lat = MathUtils.degToRad(latDeg);
  const lon = MathUtils.degToRad(lonDeg);
  return new Vector3(
    radius * Math.cos(lat) * Math.sin(lon),
    radius * Math.sin(lat),
    radius * Math.cos(lat) * Math.cos(lon),
  );
}

/** Smoothly interpolates shortest longitude path across date line and plate poses between epochs. */
export function interpolateEpoch(progress: number): {
  ageMa: number;
  plates: DeepTimePlatePose[];
  impactStrength: number;
} {
  const clamped = Math.max(0, Math.min(deepTimeEpochs.length - 1, progress));
  const i0 = Math.floor(clamped);
  const i1 = Math.min(deepTimeEpochs.length - 1, i0 + 1);
  const t = clamped - i0;
  const ease = t * t * (3 - 2 * t);

  const e0 = deepTimeEpochs[i0];
  const e1 = deepTimeEpochs[i1];
  const ageMa = Math.round(e0.ageMa + (e1.ageMa - e0.ageMa) * ease);

  const plates: DeepTimePlatePose[] = e0.plates.map((p0) => {
    const p1 = e1.plates.find((x) => x.plateId === p0.plateId) ?? p0;
    let dLon = p1.lon - p0.lon;
    if (dLon > 180) dLon -= 360;
    if (dLon < -180) dLon += 360;

    return {
      ...p0,
      lat: p0.lat + (p1.lat - p0.lat) * ease,
      lon: p0.lon + dLon * ease,
      rotDeg: p0.rotDeg + (p1.rotDeg - p0.rotDeg) * ease,
      scale: p0.scale + (p1.scale - p0.scale) * ease,
      color: ease > 0.5 ? p1.color : p0.color,
    };
  });

  const impactStrength = Math.max(0, 1 - Math.abs(ageMa - 66) / 14);
  return { ageMa, plates, impactStrength };
}

/** Multi-lobe craton polygons extruded as flat shelf plates along the spherical crust. */
const PLATE_SILHOUETTES: Record<string, [number, number, number][]> = {
  'north-america': [
    [0, 0.04, 0.22],
    [0.14, 0.1, 0.14],
    [-0.12, -0.07, 0.11],
  ],
  eurasia: [
    [0, 0.02, 0.25],
    [-0.19, 0.04, 0.16],
    [0.18, 0.03, 0.17],
    [0.27, -0.05, 0.12],
  ],
  'south-america': [
    [0, 0.05, 0.18],
    [0.02, -0.14, 0.12],
    [0.07, 0.13, 0.12],
  ],
  africa: [
    [0, 0.06, 0.2],
    [-0.12, 0.09, 0.14],
    [0.06, -0.14, 0.14],
  ],
  india: [
    [0, 0.03, 0.12],
    [0, -0.1, 0.08],
  ],
  australia: [
    [0, 0, 0.15],
    [0.1, -0.04, 0.1],
  ],
  antarctica: [
    [0, 0, 0.22],
    [0.15, 0.04, 0.13],
    [-0.14, -0.04, 0.13],
  ],
  sundaland: [
    [-0.08, 0.06, 0.085],
    [0.03, 0.02, 0.075],
    [0.13, -0.04, 0.065],
    [0.0, -0.07, 0.06],
  ],
};

function PlateCluster({ plate, highlight }: { plate: DeepTimePlatePose; highlight?: boolean }) {
  const pos = useMemo(() => latLonToVec(plate.lat, plate.lon, 1.006), [plate.lat, plate.lon]);
  const latRad = MathUtils.degToRad(plate.lat);
  const lonRad = MathUtils.degToRad(plate.lon);
  const rotRad = MathUtils.degToRad(plate.rotDeg);
  const lobes = PLATE_SILHOUETTES[plate.plateId] ?? [[0, 0, 0.14]];
  const isNusantara = plate.plateId === 'sundaland';

  return (
    <group position={pos} rotation={[0, lonRad, 0]}>
      <group rotation={[-latRad, 0, rotRad]} scale={plate.scale}>
        {lobes.map(([lx, ly, r], i) => (
          <group key={i} position={[lx, ly, 0]}>
            {/* Shallow turquoise-slate continental shelf skirt */}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.008]}>
              <cylinderGeometry args={[r * 1.12, r * 1.22, 0.016, 18]} />
              <meshStandardMaterial color="#1d5f7a" roughness={0.65} metalness={0.08} />
            </mesh>
            {/* Beveled continental craton plate top */}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.024]}>
              <cylinderGeometry args={[r * 0.88, r * 1.0, 0.024, 18]} />
              <meshStandardMaterial
                color={plate.color}
                roughness={0.76}
                metalness={0.05}
                emissive={isNusantara || highlight ? '#f59e0b' : '#000000'}
                emissiveIntensity={isNusantara ? 0.42 : highlight ? 0.25 : 0}
              />
            </mesh>
          </group>
        ))}
        {isNusantara && (
          <mesh position={[0, 0, 0.044]}>
            <ringGeometry args={[0.14, 0.18, 28]} />
            <meshBasicMaterial color="#fbbf24" transparent opacity={0.92} />
          </mesh>
        )}
      </group>
    </group>
  );
}

function ChicxulubImpact({ strength }: { strength: number }) {
  const ref = useRef<Mesh>(null);
  const pos = useMemo(() => latLonToVec(21, -89, 1.04), []);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const pulse = 1 + 0.16 * Math.sin(clock.elapsedTime * 5);
    ref.current.scale.setScalar(pulse * (0.75 + strength * 0.55));
  });

  if (strength <= 0.05) return null;

  return (
    <group position={pos}>
      <mesh ref={ref}>
        <sphereGeometry args={[0.085, 16, 12]} />
        <meshBasicMaterial color="#f97316" transparent opacity={0.92 * strength} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.18, 0.018, 12, 32]} />
        <meshBasicMaterial color="#fde047" transparent opacity={0.85 * strength} />
      </mesh>
    </group>
  );
}

function DeepEarthWorld({ progress, selectedPlateId }: { progress: number; selectedPlateId?: string | null }) {
  const worldRef = useRef<Group>(null);
  const { ageMa, plates, impactStrength } = useMemo(() => interpolateEpoch(progress), [progress]);
  const graticuleColor = useMemo(() => new Color('#1e3a5f'), []);

  // Auto-orient globe smoothly: highlight Yucatán/Atlantic around 66 Ma and Sundaland/Indonesia for <= 20 Ma
  const targetRotY = useMemo(() => {
    if (Math.abs(ageMa - 66) <= 18) return MathUtils.degToRad(58);
    if (ageMa <= 30) return MathUtils.degToRad(-95);
    return MathUtils.degToRad(-12);
  }, [ageMa]);

  useFrame((_, rawDt) => {
    if (!worldRef.current) return;
    const dt = Math.min(rawDt, 0.05);
    worldRef.current.rotation.y = MathUtils.lerp(worldRef.current.rotation.y, targetRotY, Math.min(1, dt * 3.5));
  });

  return (
    <group ref={worldRef}>
      {/* Deep Paleocean Sphere */}
      <mesh>
        <sphereGeometry args={[1, 48, 36]} />
        <meshStandardMaterial color="#0b2848" roughness={0.52} metalness={0.14} />
      </mesh>

      {/* Equator & meridian guides */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.003, 0.004, 8, 96]} />
        <meshBasicMaterial color={graticuleColor} transparent opacity={0.65} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[1.003, 0.003, 8, 96]} />
        <meshBasicMaterial color={graticuleColor} transparent opacity={0.4} />
      </mesh>

      {plates.map((plate) => (
        <PlateCluster key={plate.plateId} plate={plate} highlight={selectedPlateId === plate.plateId} />
      ))}

      <ChicxulubImpact strength={impactStrength} />
    </group>
  );
}

export function PangeaGlobe({ progress, selectedPlateId }: { progress: number; selectedPlateId?: string | null }) {
  return (
    <Canvas
      gl={{ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
      camera={{ position: [0.6, 0.65, 2.75], fov: 38, near: 0.1, far: 100 }}
      style={{ background: '#030712' }}
    >
      <color attach="background" args={['#030712']} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[5, 4, 5]} intensity={2.1} color="#fffbeb" />
      <directionalLight position={[-4, -2, -4]} intensity={0.5} color="#60a5fa" />
      <Stars radius={45} depth={20} count={1800} factor={2.5} fade speed={0.2} />
      <DeepEarthWorld progress={progress} selectedPlateId={selectedPlateId} />
      <OrbitControls enablePan={false} minDistance={1.9} maxDistance={5.2} enableDamping dampingFactor={0.08} />
    </Canvas>
  );
}
