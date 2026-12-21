import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RoadCorridorInnerProps {
  roadProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

/**
 * Lightweight 3D WebGL highway perspective motion layer for Act 03 (Road Freight).
 * Renders sleek 3D aerodynamic speed ribbons and angled perspective corridor pulses
 * moving smoothly toward the viewer in sync with the scroll-driven truck approach.
 */
const RoadCorridorInner: React.FC<RoadCorridorInnerProps> = ({
  roadProgressRef,
  reducedMotion,
}) => {
  const streaksRef = useRef<THREE.Group>(null);
  const beaconsRef = useRef<THREE.Group>(null);

  const streaks = useMemo(() => {
    const list: {
      x: number;
      y: number;
      z: number;
      len: number;
      speed: number;
      color: string;
      opacity: number;
    }[] = [];

    // Ground-level highway perspective lane pulses + upper slipstream lines
    for (let i = 0; i < 42; i++) {
      const isLane = i < 24;
      const side = i % 2 === 0 ? -1 : 1;
      const x = isLane
        ? side * (1.2 + ((i * 0.618) % 1) * 4.8)
        : side * (2.4 + ((i * 0.73) % 1) * 4.2);
      const y = isLane
        ? -2.35 + ((i * 0.31) % 1) * 0.85
        : -0.4 + ((i * 0.43) % 1) * 3.1;
      const z = -20 + ((i * 0.81) % 1) * 24;

      list.push({
        x,
        y,
        z,
        len: isLane ? 1.8 + (i % 3) * 0.8 : 1.3 + (i % 4) * 0.55,
        speed: isLane ? 15 + (i % 4) * 3.5 : 10 + (i % 4) * 2.5,
        color: i % 3 === 0 ? '#0057FF' : i % 2 === 0 ? '#38BDF8' : '#FFFFFF',
        opacity: isLane ? 0.36 : 0.28,
      });
    }
    return list;
  }, []);

  const beacons = useMemo(() => {
    const pts: { x: number; y: number; z: number; speed: number; radius: number }[] = [];
    for (let i = 0; i < 16; i++) {
      pts.push({
        x: -3.2 + (i / 15) * 8.4,
        y: -2.05 + ((i * 0.57) % 1) * 0.55,
        z: -16 + ((i * 0.69) % 1) * 20,
        speed: 11 + (i % 4) * 2.6,
        radius: 0.032 + (i % 3) * 0.012,
      });
    }
    return pts;
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const boost = 1 + (roadProgressRef.current || 0) * 1.4;

    if (streaksRef.current) {
      const children = streaksRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const mesh = children[i];
        const cfg = streaks[i];
        if (!mesh || !cfg) continue;
        mesh.position.z += dt * cfg.speed * boost;
        if (mesh.position.z > 5.2) mesh.position.z = -20;
      }
    }

    if (beaconsRef.current) {
      const children = beaconsRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const mesh = children[i];
        const cfg = beacons[i];
        if (!mesh || !cfg) continue;
        mesh.position.z += dt * cfg.speed * boost;
        if (mesh.position.z > 4.8) mesh.position.z = -16;
      }
    }
  });

  return (
    <group rotation={[0.04, -0.14, 0]}>
      <group ref={streaksRef}>
        {streaks.map((s, idx) => (
          <mesh key={idx} position={[s.x, s.y, s.z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.01, 0.003, s.len, 4]} />
            <meshBasicMaterial color={s.color} transparent opacity={s.opacity} depthWrite={false} />
          </mesh>
        ))}
      </group>
      <group ref={beaconsRef}>
        {beacons.map((b, idx) => (
          <mesh key={idx} position={[b.x, b.y, b.z]}>
            <sphereGeometry args={[b.radius, 8, 8]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? '#0057FF' : '#38BDF8'}
              transparent
              opacity={0.48}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

interface RoadCorridorCanvasProps {
  dpr: [number, number];
  isVisible: boolean;
  roadProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

export const RoadCorridorCanvas: React.FC<RoadCorridorCanvasProps> = ({
  dpr,
  isVisible,
  roadProgressRef,
  reducedMotion,
}) => (
  <Canvas
    dpr={dpr}
    frameloop={isVisible ? 'always' : 'never'}
    camera={{ position: [0, 0.25, 5.4], fov: 54, near: 0.1, far: 45 }}
    gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
    className="pointer-events-none h-full w-full"
  >
    <RoadCorridorInner roadProgressRef={roadProgressRef} reducedMotion={reducedMotion} />
  </Canvas>
);
