import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { AircraftModel } from '../models/AircraftModel';
import { ContainerShipModel } from '../models/ContainerShipModel';
import { SceneLighting } from '../components/SceneLighting';

export type DioramaFocusMode = 'all' | 'air' | 'ocean' | 'container' | 'warehousing';

interface DioramaWorldProps {
  focusMode: DioramaFocusMode;
  reducedMotion: boolean;
}

const CAMERA_PRESETS: Record<
  DioramaFocusMode,
  { pos: THREE.Vector3; target: THREE.Vector3 }
> = {
  all: { pos: new THREE.Vector3(9.4, 7.2, 9.8), target: new THREE.Vector3(0, 0.5, 0) },
  air: { pos: new THREE.Vector3(7.6, 6.8, 7.6), target: new THREE.Vector3(0, 2.35, 0) },
  ocean: { pos: new THREE.Vector3(7.2, 4.2, 8.8), target: new THREE.Vector3(1.4, 0.1, 2.1) },
  container: { pos: new THREE.Vector3(6.8, 4.8, 7.4), target: new THREE.Vector3(1.1, 0.5, -0.4) },
  warehousing: { pos: new THREE.Vector3(-7.6, 5.8, 7.8), target: new THREE.Vector3(-2.1, 0.7, -1.2) },
};

/**
 * Floating architectural scale-model 3D diorama unifying all OVAL GLOBAL services:
 * - Cargo aircraft continuously flying along a glowing orbital air corridor overhead
 * - Container vessel continuously gliding along the deep-blue maritime shipping channel
 * - Animated Ship-to-Shore gantry crane & ISO container stacking yard on the quay
 * - Modern white-and-blue export warehouse with illuminated skylights & loading docks
 */
const DioramaWorld: React.FC<DioramaWorldProps> = ({ focusMode, reducedMotion }) => {
  const { camera } = useThree();
  const aircraftOrbitRef = useRef<THREE.Group>(null);
  const shipTravelRef = useRef<THREE.Group>(null);
  const craneTrolleyRef = useRef<THREE.Group>(null);
  const agvRef = useRef<THREE.Mesh>(null);
  const waterRef = useRef<THREE.Mesh>(null);
  const targetSmooth = useRef(new THREE.Vector3(0, 0.5, 0));
  const lastModeRef = useRef<DioramaFocusMode>(focusMode);
  const isTransitioningRef = useRef(false);

  // Glowing overhead elliptical flight path
  const flightArcGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * 4.5, 3.15 + Math.sin(a * 2) * 0.25, Math.sin(a) * 3.6));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    return new THREE.TubeGeometry(curve, 96, 0.024, 8, true);
  }, []);

  // Organized ISO Container Yard Stacks
  const containerStacks = useMemo(() => {
    const palette = ['#0057FF', '#002B5B', '#FFFFFF', '#38BDF8', '#1D4ED8'];
    const items: { pos: [number, number, number]; color: string }[] = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const tiers = 1 + ((row + col) % 3);
        for (let t = 0; t < tiers; t++) {
          items.push({
            pos: [0.6 + row * 0.85, 0.34 + t * 0.28, -2.6 + col * 1.15],
            color: palette[(row * 3 + col * 2 + t) % palette.length],
          });
        }
      }
    }
    return items;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    // Smooth one-shot camera focus glide whenever focusMode changes (allows OrbitControls freely after)
    if (lastModeRef.current !== focusMode) {
      lastModeRef.current = focusMode;
      isTransitioningRef.current = true;
    }
    if (isTransitioningRef.current) {
      const preset = CAMERA_PRESETS[focusMode];
      camera.position.lerp(preset.pos, reducedMotion ? 1 : dt * 4.2);
      targetSmooth.current.lerp(preset.target, reducedMotion ? 1 : dt * 4.2);
      camera.lookAt(targetSmooth.current);
      if (camera.position.distanceTo(preset.pos) < 0.08) {
        isTransitioningRef.current = false;
      }
    }

    if (reducedMotion) return;

    // 1. Aircraft flying continuously along the glowing air corridor overhead
    if (aircraftOrbitRef.current) {
      const angle = t * 0.42;
      const rx = 4.5;
      const rz = 3.6;
      const x = Math.cos(angle) * rx;
      const z = Math.sin(angle) * rz;
      const y = 3.15 + Math.sin(angle * 2) * 0.25;

      const nextAngle = angle + 0.04;
      const nx = Math.cos(nextAngle) * rx;
      const nz = Math.sin(nextAngle) * rz;
      const ny = 3.15 + Math.sin(nextAngle * 2) * 0.25;

      aircraftOrbitRef.current.position.set(x, y, z);
      aircraftOrbitRef.current.lookAt(nx, ny, nz);
      aircraftOrbitRef.current.rotation.z -= 0.24; // natural inward banking turn
    }

    // 2. Container ship gliding smoothly along the front maritime channel
    if (shipTravelRef.current) {
      const cycle = ((t * 0.55 + 4.5) % 9) - 4.5; // glides cleanly from -4.5 to +4.5
      shipTravelRef.current.position.x = cycle;
      shipTravelRef.current.position.y = 0.06 + Math.sin(t * 1.4) * 0.025;
      // Smooth scale fade at channel entry/exit ends so looping feels seamless
      const edgeFade = 1 - THREE.MathUtils.smoothstep(Math.abs(cycle), 3.4, 4.5);
      shipTravelRef.current.scale.setScalar(0.32 * Math.max(0.001, edgeFade));
    }

    // 3. Port gantry crane trolley transferring containers between quay & ship channel
    if (craneTrolleyRef.current) {
      craneTrolleyRef.current.position.z = 0.35 + Math.sin(t * 0.9) * 0.72;
    }

    // 4. Mini electric cargo shuttle gliding between warehouse loading dock and container yard
    if (agvRef.current) {
      agvRef.current.position.x = -0.35 + Math.sin(t * 1.1) * 0.65;
    }

    // 5. Subtle shimmering maritime channel surface pulse
    if (waterRef.current) {
      waterRef.current.position.y = -0.02 + Math.sin(t * 1.2) * 0.012;
    }
  });

  return (
    <>
      <color attach="background" args={['#EEF5FD']} />
      <SceneLighting variant="studio" />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        minPolarAngle={0.45}
        maxPolarAngle={1.32}
        autoRotate={!reducedMotion && focusMode === 'all'}
        autoRotateSpeed={0.35}
        onStart={() => {
          isTransitioningRef.current = false;
        }}
      />

      {/* ================= FLOATING ARCHITECTURAL DIORAMA PLINTH ================= */}
      <group position={[0, -0.35, 0]}>
        {/* Lower Deep Navy Architectural Trim Base */}
        <mesh position={[0, -0.38, 0]} receiveShadow>
          <boxGeometry args={[9.2, 0.34, 7.6]} />
          <meshStandardMaterial color="#002B5B" roughness={0.38} metalness={0.22} />
        </mesh>

        {/* Main Ceramic White Terminal & Warehouse Platform (Back Half) */}
        <mesh position={[0, 0, -1.15]} receiveShadow castShadow>
          <boxGeometry args={[9.0, 0.44, 5.1]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.68} metalness={0.05} />
        </mesh>

        {/* Royal Blue Quay Edge Architectural Safety Border */}
        <mesh position={[0, 0.23, 1.36]}>
          <boxGeometry args={[9.0, 0.04, 0.12]} />
          <meshStandardMaterial color="#0057FF" roughness={0.35} />
        </mesh>

        {/* Deep Maritime Shipping Channel (Front Half) */}
        <mesh ref={waterRef} position={[0, -0.02, 2.55]} receiveShadow>
          <boxGeometry args={[9.0, 0.34, 2.3]} />
          <meshStandardMaterial
            color={focusMode === 'ocean' ? '#0057FF' : '#0A4B8F'}
            roughness={0.22}
            metalness={0.28}
          />
        </mesh>

        {/* Glowing Maritime Shipping Lane Line */}
        <mesh position={[0, 0.16, 2.65]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[8.4, 0.06]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.65} />
        </mesh>

        {/* ================= MODERN EXPORT WAREHOUSE COMPLEX (BACK-LEFT) ================= */}
        <group position={[-2.35, 0.22, -1.35]}>
          {/* Main Sleek White Warehouse Hall */}
          <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 1.24, 2.6]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.28} metalness={0.08} />
          </mesh>
          {/* Cantilevered Roof Fascia with Royal Blue Brand Trim */}
          <mesh position={[0, 1.28, 0]} castShadow>
            <boxGeometry args={[3.56, 0.1, 2.76]} />
            <meshStandardMaterial
              color={focusMode === 'warehousing' ? '#38BDF8' : '#0057FF'}
              roughness={0.25}
              metalness={0.2}
            />
          </mesh>
          {/* Architectural Skylight Strips */}
          {[-0.95, 0, 0.95].map((sx, i) => (
            <mesh key={i} position={[sx, 1.34, 0]}>
              <boxGeometry args={[0.48, 0.04, 2.1]} />
              <meshStandardMaterial color="#BAE6FD" roughness={0.15} metalness={0.35} />
            </mesh>
          ))}
          {/* Glazed Office Front Corner */}
          <mesh position={[-1.71, 0.52, 0.45]}>
            <boxGeometry args={[0.04, 0.72, 1.3]} />
            <meshStandardMaterial color="#0A254D" roughness={0.1} metalness={0.85} />
          </mesh>
          {/* Loading Dock Doors facing Container Yard (+X) */}
          {[-0.65, 0.15, 0.85].map((dz, i) => (
            <mesh key={i} position={[1.71, 0.34, dz]}>
              <boxGeometry args={[0.05, 0.64, 0.48]} />
              <meshStandardMaterial color="#002B5B" roughness={0.4} metalness={0.25} />
            </mesh>
          ))}
          {/* Docked Royal Blue Export Trailer at Warehouse Bay */}
          <mesh position={[2.12, 0.32, -0.65]} castShadow>
            <boxGeometry args={[0.76, 0.42, 0.38]} />
            <meshStandardMaterial color="#0057FF" roughness={0.32} metalness={0.2} />
          </mesh>
        </group>

        {/* Animated Electric Cargo Shuttle Connecting Warehouse <-> Container Yard */}
        <mesh ref={agvRef} position={[-0.35, 0.34, -0.6]} castShadow>
          <boxGeometry args={[0.38, 0.22, 0.26]} />
          <meshStandardMaterial color="#38BDF8" roughness={0.25} metalness={0.3} />
        </mesh>

        {/* ================= ISO CONTAINER STACKING YARD (BACK-RIGHT) ================= */}
        {containerStacks.map((c, idx) => (
          <mesh key={idx} position={c.pos} castShadow receiveShadow>
            <boxGeometry args={[0.68, 0.26, 0.36]} />
            <meshStandardMaterial
              color={c.color}
              roughness={0.35}
              metalness={0.22}
              emissive={focusMode === 'container' ? '#0057FF' : '#000000'}
              emissiveIntensity={focusMode === 'container' ? 0.14 : 0}
            />
          </mesh>
        ))}

        {/* ================= SHIP-TO-SHORE PORT GANTRY CRANE ================= */}
        <group position={[1.75, 0.22, 0.95]}>
          {/* Four Vertical Legs */}
          {[-0.42, 0.42].map((lx) =>
            [-0.28, 0.28].map((lz) => (
              <mesh key={`${lx}-${lz}`} position={[lx, 0.85, lz]} castShadow>
                <boxGeometry args={[0.09, 1.7, 0.09]} />
                <meshStandardMaterial color="#0057FF" roughness={0.3} metalness={0.3} />
              </mesh>
            ))
          )}
          {/* Horizontal Crane Boom Reaching Over Ocean Channel */}
          <mesh position={[0, 1.65, 0.55]} castShadow>
            <boxGeometry args={[0.34, 0.14, 2.7]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.28} metalness={0.2} />
          </mesh>
          <mesh position={[0, 1.74, 0.55]}>
            <boxGeometry args={[0.36, 0.05, 2.7]} />
            <meshStandardMaterial color="#0057FF" roughness={0.28} />
          </mesh>
          {/* Moving Trolley + Suspended Sky-Blue ISO Container */}
          <group ref={craneTrolleyRef} position={[0, 1.52, 0.5]}>
            <mesh>
              <boxGeometry args={[0.28, 0.12, 0.32]} />
              <meshStandardMaterial color="#002B5B" roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.35, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.65, 6]} />
              <meshStandardMaterial color="#64748B" />
            </mesh>
            <mesh position={[0, -0.7, 0]} castShadow>
              <boxGeometry args={[0.56, 0.24, 0.28]} />
              <meshStandardMaterial color="#38BDF8" roughness={0.3} metalness={0.25} />
            </mesh>
          </group>
        </group>

        {/* ================= LIVE SAILING CONTAINER VESSEL ================= */}
        <group ref={shipTravelRef} position={[0, 0.06, 2.55]} rotation={[0, Math.PI / 2, 0]} scale={0.32}>
          <ContainerShipModel animateMotion={false} reducedMotion={reducedMotion} simplified />
        </group>

        {/* ================= GLOWING OVERHEAD AIR CORRIDOR & LIVE AIRCRAFT ================= */}
        <mesh geometry={flightArcGeo}>
          <meshBasicMaterial
            color={focusMode === 'air' ? '#0057FF' : '#38BDF8'}
            transparent
            opacity={focusMode === 'air' ? 0.85 : 0.42}
          />
        </mesh>

        <group ref={aircraftOrbitRef} position={[4.5, 3.15, 0]}>
          <AircraftModel
            scale={0.34}
            animateFlight={false}
            reducedMotion={reducedMotion}
            showContrails
          />
        </group>
      </group>
    </>
  );
};

interface QuoteMultimodalDioramaProps {
  dpr: [number, number];
  isVisible: boolean;
  focusMode: DioramaFocusMode;
  reducedMotion: boolean;
}

export const QuoteMultimodalDiorama: React.FC<QuoteMultimodalDioramaProps> = ({
  dpr,
  isVisible,
  focusMode,
  reducedMotion,
}) => (
  <Canvas
    shadows
    dpr={dpr}
    frameloop={isVisible ? 'always' : 'never'}
    camera={{ position: [9.4, 7.2, 9.8], fov: 35, near: 0.1, far: 100 }}
    gl={{ antialias: true, powerPreference: 'high-performance' }}
    className="h-full w-full"
  >
    <DioramaWorld focusMode={focusMode} reducedMotion={reducedMotion} />
  </Canvas>
);
