import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Color, Group, IcosahedronGeometry, MathUtils, Mesh } from 'three';
import type { MineralSpecimen } from '@/content/schema';

/** Deterministic pseudo-random bumped volcanic rock geometry (Andesite). */
function useRockGeometry() {
  return useMemo(() => {
    const geo = new IcosahedronGeometry(0.95, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const n =
        1 +
        0.14 * Math.sin(x * 4.3 + y * 3.1) +
        0.09 * Math.cos(z * 5.7 - x * 2.9) +
        0.05 * Math.sin((x + y + z) * 9.0);
      pos.setXYZ(i, x * n, y * n * 0.85, z * n);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
}

function CrystalAssembly({
  specimen,
  scratchFlash,
}: {
  specimen: MineralSpecimen;
  scratchFlash: number;
}) {
  const groupRef = useRef<Group>(null);
  const scratchRef = useRef<Mesh>(null);
  const rockGeo = useRockGeometry();
  const col = useMemo(() => new Color(specimen.color), [specimen.color]);

  const isMetallic = specimen.id === 'pyrite';
  const isClearCrystal = ['quartz', 'fluorite', 'calcite', 'diamond', 'topaz', 'gypsum'].includes(specimen.id);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.35;
    }
    if (scratchRef.current && scratchFlash > 0) {
      const age = (performance.now() - scratchFlash) / 1000;
      const mat = scratchRef.current.material as { opacity: number };
      mat.opacity = age < 1.4 ? Math.max(0, 1 - age / 1.4) : 0;
      scratchRef.current.visible = mat.opacity > 0.02;
    }
  });

  const renderShape = () => {
    switch (specimen.crystalShape) {
      case 'hexprism':
        return (
          <group>
            <mesh position={[0, -0.15, 0]}>
              <cylinderGeometry args={[0.56, 0.56, 1.32, 6]} />
              <meshPhysicalMaterial
                color={col}
                roughness={0.14}
                metalness={0.05}
                clearcoat={0.95}
                transmission={isClearCrystal ? 0.32 : 0}
                thickness={1.2}
              />
            </mesh>
            <mesh position={[0, 0.81, 0]}>
              <coneGeometry args={[0.56, 0.62, 6]} />
              <meshPhysicalMaterial
                color={col}
                roughness={0.12}
                metalness={0.05}
                clearcoat={1}
                transmission={isClearCrystal ? 0.32 : 0}
                thickness={1.0}
              />
            </mesh>
            {/* Crisp crystal prism striation ribs */}
            {[-0.35, -0.08, 0.18].map((ry) => (
              <mesh key={ry} position={[0, ry, 0]}>
                <cylinderGeometry args={[0.572, 0.572, 0.025, 6]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.25} transparent opacity={0.42} />
              </mesh>
            ))}
            {/* Smaller twin satellite crystal */}
            <group position={[0.42, -0.35, 0.25]} rotation={[0.25, 0.4, -0.38]} scale={0.52}>
              <mesh position={[0, 0, 0]}>
                <cylinderGeometry args={[0.45, 0.45, 1.0, 6]} />
                <meshPhysicalMaterial color={col} roughness={0.18} clearcoat={0.85} />
              </mesh>
              <mesh position={[0, 0.72, 0]}>
                <coneGeometry args={[0.45, 0.45, 6]} />
                <meshPhysicalMaterial color={col} roughness={0.18} clearcoat={0.85} />
              </mesh>
            </group>
          </group>
        );

      case 'cube':
        return (
          <group>
            <mesh rotation={[0.28, 0.55, 0.15]}>
              <boxGeometry args={[1.05, 1.05, 1.05]} />
              <meshStandardMaterial
                color={col}
                metalness={isMetallic ? 0.92 : 0.18}
                roughness={isMetallic ? 0.18 : 0.22}
              />
            </mesh>
            <mesh position={[0.45, 0.32, 0.38]} rotation={[-0.2, 0.8, 0.35]}>
              <boxGeometry args={[0.55, 0.55, 0.55]} />
              <meshStandardMaterial
                color={col}
                metalness={isMetallic ? 0.92 : 0.18}
                roughness={isMetallic ? 0.18 : 0.22}
              />
            </mesh>
          </group>
        );

      case 'octahedron':
        return (
          <group>
            <mesh>
              <octahedronGeometry args={[0.92, 0]} />
              <meshPhysicalMaterial
                color={col}
                roughness={0.04}
                metalness={0.08}
                clearcoat={1}
                reflectivity={1}
                ior={2.4}
              />
            </mesh>
            <mesh scale={0.62} rotation={[0, Math.PI / 4, 0]}>
              <octahedronGeometry args={[0.92, 0]} />
              <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.28} roughness={0.05} />
            </mesh>
          </group>
        );

      case 'rhombohedron':
        return (
          <group rotation={[0.25, 0.3, 0.22]}>
            <mesh scale={[1.15, 0.85, 0.92]} rotation={[0.35, 0, 0.32]}>
              <boxGeometry args={[0.95, 0.95, 0.95]} />
              <meshPhysicalMaterial
                color={col}
                roughness={0.18}
                clearcoat={0.85}
                transmission={specimen.id === 'calcite' ? 0.36 : 0.1}
                thickness={0.9}
              />
            </mesh>
          </group>
        );

      case 'cluster':
        return (
          <group>
            {[
              [0, 0, 0, 0.65],
              [0.42, -0.15, 0.28, 0.44],
              [-0.4, 0.18, 0.2, 0.48],
              [0.18, 0.32, -0.35, 0.4],
              [-0.25, -0.25, -0.32, 0.42],
            ].map(([x, y, z, r], i) => (
              <mesh key={i} position={[x, y, z]} rotation={[i * 0.5, i * 0.9, 0]}>
                <dodecahedronGeometry args={[r, 0]} />
                <meshPhysicalMaterial color={col} roughness={0.22} clearcoat={0.75} />
              </mesh>
            ))}
          </group>
        );

      case 'layered-block':
        return (
          <group rotation={[0.22, 0.4, 0.08]}>
            {[-0.36, -0.18, 0, 0.18, 0.36].map((y, idx) => (
              <mesh key={idx} position={[idx * 0.03 - 0.06, y, 0]} rotation={[0, idx * 0.15, 0]}>
                <boxGeometry args={[1.3, 0.14, 1.02]} />
                <meshStandardMaterial color={col} roughness={0.35} metalness={0.15} />
              </mesh>
            ))}
          </group>
        );

      case 'rock-cylinder':
      default:
        return (
          <group>
            <mesh geometry={rockGeo}>
              <meshStandardMaterial color={col} roughness={0.88} metalness={0.05} flatShading />
            </mesh>
            {/* Phenocrysts embedded on surface */}
            {[
              [0.55, 0.35, 0.55],
              [-0.6, 0.22, 0.45],
              [0.2, -0.45, 0.65],
              [-0.45, -0.35, -0.58],
              [0.62, -0.2, -0.42],
            ].map(([x, y, z], i) => (
              <mesh key={i} position={[x, y, z]} rotation={[i, i * 1.4, 0]}>
                <boxGeometry args={[0.16, 0.09, 0.07]} />
                <meshStandardMaterial color={i % 2 === 0 ? '#f1f5f9' : '#0f172a'} roughness={0.35} />
              </mesh>
            ))}
          </group>
        );
    }
  };

  return (
    <group ref={groupRef}>
      {renderShape()}
      {/* Animated scratch mark glow */}
      <mesh ref={scratchRef} position={[0, 0.1, 0.55]} rotation={[0, 0, -0.45]} visible={false}>
        <boxGeometry args={[1.15, 0.045, 0.4]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={0} />
      </mesh>
    </group>
  );
}

function CameraZoomRig({ zoomLevel }: { zoomLevel: 1 | 10 | 25 }) {
  const { camera } = useThree();
  const targetDist = zoomLevel === 25 ? 2.25 : zoomLevel === 10 ? 2.75 : 3.6;

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const curr = camera.position.length();
    if (Math.abs(curr - targetDist) > 0.02) {
      const next = MathUtils.lerp(curr, targetDist, Math.min(1, dt * 6));
      camera.position.setLength(next);
    }
  });
  return null;
}

export function SpecimenViewer3D({
  specimen,
  zoomLevel,
  scratchFlash,
}: {
  specimen: MineralSpecimen;
  zoomLevel: 1 | 10 | 25;
  scratchFlash: number;
}) {
  return (
    <Canvas
      gl={{ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
      camera={{ position: [1.8, 1.35, 3.0], fov: 36, near: 0.1, far: 50 }}
      style={{ background: '#090d16' }}
    >
      <color attach="background" args={['#090d16']} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 5]} intensity={2.3} color="#ffffff" />
      <directionalLight position={[-5, 2, -4]} intensity={0.85} color="#93c5fd" />
      <pointLight position={[0, -3, 3]} intensity={0.55} color="#fde68a" />
      <CrystalAssembly specimen={specimen} scratchFlash={scratchFlash} />
      <CameraZoomRig zoomLevel={zoomLevel} />
      <OrbitControls enablePan={false} minDistance={1.4} maxDistance={6.0} enableDamping />
    </Canvas>
  );
}
