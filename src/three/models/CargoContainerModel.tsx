import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getContainerBrandTexture, getCorrugatedBumpTexture } from '../textures';

interface CargoContainerModelProps {
  variant?: 'royal' | 'navy' | 'white';
  scale?: number;
  reducedMotion?: boolean;
}

/**
 * High-detail 40ft High-Cube ISO shipping container with corrugated siding,
 * OVAL GLOBAL stenciled livery, corner castings, and lock-bar doors.
 */
export const CargoContainerModel: React.FC<CargoContainerModelProps> = ({
  variant = 'royal',
  scale = 1,
  reducedMotion = false,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const sideTexture = useMemo(() => getContainerBrandTexture(variant), [variant]);
  const bumpTexture = useMemo(() => getCorrugatedBumpTexture(), []);

  const bodyColor =
    variant === 'royal' ? '#0057FF' : variant === 'navy' ? '#002B5B' : '#F8FAFC';

  useFrame((state, delta) => {
    if (reducedMotion || !groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y += delta * 0.16;
    groupRef.current.position.y = Math.sin(t * 1.1) * 0.06;
  });

  // Materials array for BoxGeometry: [+x, -x, +y, -y, +z, -z]
  const materials = useMemo(() => {
    const plainSide = new THREE.MeshStandardMaterial({
      color: bodyColor,
      roughness: 0.34,
      metalness: 0.24,
      bumpMap: bumpTexture,
      bumpScale: 0.025,
    });
    const brandedSide = new THREE.MeshStandardMaterial({
      map: sideTexture,
      roughness: 0.34,
      metalness: 0.2,
      bumpMap: bumpTexture,
      bumpScale: 0.025,
    });
    const roofBottom = new THREE.MeshStandardMaterial({
      color: bodyColor,
      roughness: 0.42,
      metalness: 0.22,
      bumpMap: bumpTexture,
      bumpScale: 0.02,
    });
    return [plainSide, plainSide, roofBottom, roofBottom, brandedSide, brandedSide];
  }, [bodyColor, sideTexture, bumpTexture]);

  const cornerPositions: [number, number, number][] = [
    [-2.02, -0.74, -0.74],
    [-2.02, -0.74, 0.74],
    [-2.02, 0.74, -0.74],
    [-2.02, 0.74, 0.74],
    [2.02, -0.74, -0.74],
    [2.02, -0.74, 0.74],
    [2.02, 0.74, -0.74],
    [2.02, 0.74, 0.74],
  ];

  return (
    <group ref={groupRef} scale={scale} rotation={[0.14, -0.58, 0]}>
      {/* Main Container Box */}
      <mesh material={materials} castShadow receiveShadow>
        <boxGeometry args={[4.1, 1.54, 1.54]} />
      </mesh>

      {/* Reinforced Corner Castings */}
      {cornerPositions.map((pos, idx) => (
        <mesh key={idx} position={pos} castShadow>
          <boxGeometry args={[0.16, 0.16, 0.16]} />
          <meshStandardMaterial color="#002B5B" roughness={0.35} metalness={0.55} />
        </mesh>
      ))}

      {/* Vertical Lock Bars on Container Door End (+X) */}
      {[-0.45, -0.18, 0.18, 0.45].map((z, idx) => (
        <mesh key={idx} position={[2.08, 0, z]}>
          <cylinderGeometry args={[0.02, 0.02, 1.42, 8]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.25} metalness={0.85} />
        </mesh>
      ))}
    </group>
  );
};
