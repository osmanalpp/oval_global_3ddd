import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CloudLayerProps {
  count?: number;
  yRange?: [number, number];
  spread?: number;
  speed?: number;
  opacity?: number;
  reducedMotion?: boolean;
}

interface CloudPuff {
  x: number;
  y: number;
  z: number;
  scale: number;
  speedMul: number;
  puffs: { ox: number; oy: number; oz: number; r: number }[];
}

export const CloudLayer: React.FC<CloudLayerProps> = ({
  count = 8,
  yRange = [1.2, 4.5],
  spread = 22,
  speed = 0.25,
  opacity = 0.72,
  reducedMotion = false,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  const clouds = useMemo<CloudPuff[]>(() => {
    const items: CloudPuff[] = [];
    for (let i = 0; i < count; i++) {
      const seed = (i + 1) * 1.6180339;
      const x = ((Math.sin(seed * 12.9898) * 43758.5453) % 1) * spread - spread / 2;
      const z = ((Math.cos(seed * 78.233) * 23421.631) % 1) * (spread * 0.7) - spread * 0.35;
      const yNorm = Math.abs(Math.sin(seed * 3.14));
      const y = yRange[0] + yNorm * (yRange[1] - yRange[0]);
      const scale = 0.85 + (i % 4) * 0.28;
      items.push({
        x,
        y,
        z,
        scale,
        speedMul: 0.7 + (i % 3) * 0.25,
        puffs: [
          { ox: 0, oy: 0, oz: 0, r: 1.0 },
          { ox: 0.9, oy: -0.1, oz: 0.15, r: 0.78 },
          { ox: -0.85, oy: -0.14, oz: -0.1, r: 0.72 },
          { ox: 0.35, oy: 0.32, oz: -0.15, r: 0.68 },
          { ox: -0.35, oy: 0.2, oz: 0.2, r: 0.62 },
        ],
      });
    }
    return items;
  }, [count, spread, yRange]);

  useFrame((_, delta) => {
    if (reducedMotion || !groupRef.current) return;
    const children = groupRef.current.children;
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      const cloud = clouds[i];
      if (!child || !cloud) continue;
      child.position.x += delta * speed * cloud.speedMul;
      if (child.position.x > spread * 0.65) {
        child.position.x = -spread * 0.65;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {clouds.map((cloud, idx) => (
        <group
          key={idx}
          position={[cloud.x, cloud.y, cloud.z]}
          scale={[cloud.scale * 1.4, cloud.scale * 0.42, cloud.scale * 0.9]}
        >
          {cloud.puffs.map((p, pIdx) => (
            <mesh key={pIdx} position={[p.ox, p.oy, p.oz]}>
              <sphereGeometry args={[p.r, 14, 12]} />
              <meshStandardMaterial
                color="#FFFFFF"
                roughness={0.95}
                metalness={0}
                transparent
                opacity={opacity}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};
