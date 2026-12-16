import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { AircraftModel } from '../models/AircraftModel';
import { ContainerShipModel, OceanSurface } from '../models/ContainerShipModel';
import { WarehouseModel } from '../models/WarehouseModel';
import { SceneLighting } from '../components/SceneLighting';
import { CloudLayer } from '../components/CloudLayer';

interface StageProps {
  dpr: [number, number];
  isVisible: boolean;
  reducedMotion: boolean;
  simplified?: boolean;
}

const AirFreightInner: React.FC<{ reducedMotion: boolean; simplified?: boolean }> = ({
  reducedMotion,
  simplified,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  const routeCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-6.5, -1.2, -3.2),
      new THREE.Vector3(-2.0, 0.2, -1.1),
      new THREE.Vector3(2.2, 0.9, 0.9),
      new THREE.Vector3(6.8, 2.0, 3.0),
    ]);
  }, []);

  const routeGeo = useMemo(() => new THREE.TubeGeometry(routeCurve, 64, 0.025, 8, false), [routeCurve]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.x = Math.sin(t * 0.45) * 0.45;
      groupRef.current.position.y = 0.25 + Math.sin(t * 0.9) * 0.14;
    }
    if (pulseRef.current) {
      const pt = routeCurve.getPointAt((t * 0.22) % 1);
      pulseRef.current.position.copy(pt);
    }
  });

  return (
    <>
      <color attach="background" args={['#F2F7FF']} />
      <fog attach="fog" args={['#F2F7FF', 14, 34]} />
      <SceneLighting variant="daylight" />
      <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={0.9} maxPolarAngle={1.65} />

      <CloudLayer
        count={simplified ? 3 : 6}
        yRange={[-2.2, -0.8]}
        spread={16}
        speed={0.32}
        opacity={0.75}
        reducedMotion={reducedMotion}
      />

      {/* Animated Aviation Flight Path Vector */}
      <mesh geometry={routeGeo}>
        <meshBasicMaterial color="#0057FF" transparent opacity={0.45} />
      </mesh>
      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshBasicMaterial color="#38BDF8" />
      </mesh>

      <group ref={groupRef} position={[0, 0.25, 0]} rotation={[0.04, 0.72, -0.08]}>
        <AircraftModel scale={0.86} animateFlight reducedMotion={reducedMotion} showContrails />
      </group>
    </>
  );
};

export const AirFreightStage: React.FC<StageProps> = ({
  dpr,
  isVisible,
  reducedMotion,
  simplified,
}) => (
  <Canvas
    shadows={!simplified}
    dpr={dpr}
    frameloop={isVisible ? 'always' : 'never'}
    camera={{ position: [5.5, 2.8, 7.6], fov: 38 }}
    gl={{ antialias: true }}
  >
    <AirFreightInner reducedMotion={reducedMotion} simplified={simplified} />
  </Canvas>
);

const OceanFreightInner: React.FC<{ reducedMotion: boolean; simplified?: boolean }> = ({
  reducedMotion,
  simplified,
}) => {
  const vesselRef = useRef<THREE.Group>(null);
  const routeBeaconRef = useRef<THREE.Mesh>(null);

  const shippingLane = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-7, -0.35, 3.5),
        new THREE.Vector3(-2, -0.35, 1.4),
        new THREE.Vector3(2.8, -0.35, -1.2),
        new THREE.Vector3(7.5, -0.35, -3.8),
      ]),
    []
  );

  const laneGeo = useMemo(() => new THREE.TubeGeometry(shippingLane, 60, 0.032, 8, false), [shippingLane]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (vesselRef.current) {
      vesselRef.current.position.z = Math.sin(t * 0.3) * 0.55;
    }
    if (routeBeaconRef.current) {
      const pt = shippingLane.getPointAt((t * 0.14) % 1);
      routeBeaconRef.current.position.copy(pt);
    }
  });

  return (
    <>
      <color attach="background" args={['#EAF3FF']} />
      <fog attach="fog" args={['#EAF3FF', 16, 36]} />
      <SceneLighting variant="maritime" />
      <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={0.75} maxPolarAngle={1.38} />

      <group ref={vesselRef} position={[0, 0.05, 0]} rotation={[0, 0.55, 0]}>
        <ContainerShipModel
          scale={0.95}
          animateMotion
          reducedMotion={reducedMotion}
          simplified={simplified}
        />
      </group>

      {/* Animated Shipping Route Curve */}
      <mesh geometry={laneGeo}>
        <meshBasicMaterial color="#0057FF" transparent opacity={0.45} />
      </mesh>
      <mesh ref={routeBeaconRef}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>

      <OceanSurface y={-0.48} size={56} color="#BEE0FD" reducedMotion={reducedMotion} />
    </>
  );
};

export const OceanFreightStage: React.FC<StageProps> = ({
  dpr,
  isVisible,
  reducedMotion,
  simplified,
}) => (
  <Canvas
    shadows={!simplified}
    dpr={dpr}
    frameloop={isVisible ? 'always' : 'never'}
    camera={{ position: [6.8, 3.6, 8.2], fov: 38 }}
    gl={{ antialias: true }}
  >
    <OceanFreightInner reducedMotion={reducedMotion} simplified={simplified} />
  </Canvas>
);

interface WarehouseStageProps extends StageProps {
  cutawayProgress: number;
}

export const WarehouseScene: React.FC<WarehouseStageProps> = ({
  dpr,
  isVisible,
  reducedMotion,
  simplified,
  cutawayProgress,
}) => (
  <Canvas
    shadows={!simplified}
    dpr={dpr}
    frameloop={isVisible ? 'always' : 'never'}
    camera={{ position: [8.8, 7.6, 9.2], fov: 36 }}
    gl={{ antialias: true }}
  >
    <color attach="background" args={['#F4F8FF']} />
    <SceneLighting variant="studio" />
    <OrbitControls
      enableZoom={false}
      enablePan={false}
      minPolarAngle={0.6}
      maxPolarAngle={1.32}
      autoRotate={!reducedMotion}
      autoRotateSpeed={0.4}
    />
    <WarehouseModel
      position={[0, -0.7, 0]}
      scale={0.84}
      cutawayProgress={cutawayProgress}
      reducedMotion={reducedMotion}
    />
  </Canvas>
);
