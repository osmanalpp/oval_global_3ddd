import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getCorrugatedBumpTexture } from '../textures';

export interface ContainerShipModelProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  animateMotion?: boolean;
  reducedMotion?: boolean;
  simplified?: boolean;
}

interface ContainerBoxSpec {
  pos: [number, number, number];
  color: string;
}

/**
 * Architectural ocean container vessel with sculpted bow, tiered superstructure bridge,
 * radar mast, OVAL GLOBAL funnel, stacked corrugated ISO containers, and wake ribbons.
 */
export const ContainerShipModel: React.FC<ContainerShipModelProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  animateMotion = true,
  reducedMotion = false,
  simplified = false,
}) => {
  const shipRef = useRef<THREE.Group>(null);
  const bumpTex = useMemo(() => getCorrugatedBumpTexture(), []);

  // Sculpted ship hull geometry (pointing along +Z)
  const hullGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.15, -5.2);
    shape.lineTo(1.15, -5.2);
    shape.lineTo(1.22, 2.4);
    shape.quadraticCurveTo(1.18, 4.4, 0, 5.8);
    shape.quadraticCurveTo(-1.18, 4.4, -1.22, 2.4);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.05,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.08,
      bevelSegments: 3,
    });
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  // Curated corporate blue & white container stack arrangement
  const containerSpecs = useMemo<ContainerBoxSpec[]>(() => {
    const palette = ['#0057FF', '#002B5B', '#FFFFFF', '#38BDF8', '#1D4ED8', '#EAF2FF'];
    const items: ContainerBoxSpec[] = [];
    const baysZ = simplified ? [-2.4, -0.7, 1.0, 2.7] : [-3.1, -1.9, -0.7, 0.5, 1.7, 2.9];
    const colsX = [-0.72, -0.24, 0.24, 0.72];

    baysZ.forEach((z, bIdx) => {
      colsX.forEach((x, cIdx) => {
        const maxTiers = bIdx === baysZ.length - 1 ? 2 : 3 + ((bIdx + cIdx) % 2);
        for (let t = 0; t < maxTiers; t++) {
          const colorIdx = (bIdx * 5 + cIdx * 3 + t * 2) % palette.length;
          items.push({
            pos: [x, 0.42 + t * 0.34, z],
            color: palette[colorIdx],
          });
        }
      });
    });

    return items;
  }, [simplified]);

  useFrame((state) => {
    if (!animateMotion || reducedMotion || !shipRef.current) return;
    const t = state.clock.getElapsedTime();
    shipRef.current.position.y = position[1] + Math.sin(t * 0.9) * 0.06;
    shipRef.current.rotation.z = rotation[2] + Math.sin(t * 0.65) * 0.018;
    shipRef.current.rotation.x = rotation[0] + Math.cos(t * 0.8) * 0.012;
  });

  return (
    <group ref={shipRef} position={position} rotation={rotation} scale={scale}>
      {/* Main Deep Navy Hull */}
      <mesh geometry={hullGeometry} position={[0, 0.25, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#002B5B" roughness={0.38} metalness={0.25} />
      </mesh>

      {/* Lower Royal Blue Waterline Hull Band */}
      <mesh geometry={hullGeometry} position={[0, -0.32, 0]} scale={[0.985, 0.45, 0.99]}>
        <meshStandardMaterial color="#0057FF" roughness={0.4} metalness={0.2} />
      </mesh>

      {/* Crisp White Deck Coaming */}
      <mesh position={[0, 0.28, -0.3]} receiveShadow>
        <boxGeometry args={[2.32, 0.1, 8.6]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.5} metalness={0.15} />
      </mesh>

      {/* Bulbous Bow */}
      <mesh position={[0, -0.5, 5.65]} scale={[0.45, 0.42, 0.9]}>
        <sphereGeometry args={[0.6, 18, 14]} />
        <meshStandardMaterial color="#0057FF" roughness={0.35} metalness={0.2} />
      </mesh>

      {/* Tiered White Superstructure / Accommodation Block */}
      <group position={[0, 0.32, -4.15]}>
        <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.05, 1.15, 1.18]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.25} metalness={0.1} />
        </mesh>
        <mesh position={[0, 1.38, -0.05]} castShadow>
          <boxGeometry args={[1.65, 0.55, 0.95]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.25} metalness={0.1} />
        </mesh>
        {/* Navigation Bridge Wings */}
        <mesh position={[0, 1.82, 0.08]} castShadow>
          <boxGeometry args={[2.55, 0.36, 0.64]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.22} metalness={0.12} />
        </mesh>
        {/* Panoramic Bridge Glazing */}
        <mesh position={[0, 1.84, 0.41]}>
          <boxGeometry args={[2.25, 0.16, 0.04]} />
          <meshStandardMaterial color="#071933" roughness={0.08} metalness={0.9} />
        </mesh>
        {/* Bridge roof & Radar Mast */}
        <mesh position={[0, 2.38, -0.02]}>
          <cylinderGeometry args={[0.04, 0.07, 0.85, 10]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh position={[0, 2.66, 0.02]}>
          <boxGeometry args={[0.75, 0.04, 0.04]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.3} metalness={0.7} />
        </mesh>
        {/* Funnel / Exhaust Stack in OVAL Royal Blue */}
        <mesh position={[0, 1.72, -0.58]} castShadow>
          <boxGeometry args={[0.56, 1.05, 0.48]} />
          <meshStandardMaterial color="#0057FF" roughness={0.28} metalness={0.2} />
        </mesh>
        <mesh position={[0, 2.28, -0.58]}>
          <boxGeometry args={[0.58, 0.12, 0.5]} />
          <meshStandardMaterial color="#002B5B" roughness={0.35} metalness={0.2} />
        </mesh>
      </group>

      {/* Stacked Corrugated ISO Containers */}
      {containerSpecs.map((c, idx) => (
        <mesh key={idx} position={c.pos} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.31, 1.08]} />
          <meshStandardMaterial
            color={c.color}
            roughness={0.38}
            metalness={0.22}
            bumpMap={bumpTex}
            bumpScale={0.015}
          />
        </mesh>
      ))}

      {/* Subtle Architectural Bow & Stern Wake Lines */}
      <mesh position={[0, -0.45, -6.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.1, 3.2]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.26} depthWrite={false} />
      </mesh>
      <mesh position={[0.78, -0.44, 3.2]} rotation={[-Math.PI / 2, 0, 0.22]}>
        <planeGeometry args={[0.16, 4.4]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.35} depthWrite={false} />
      </mesh>
      <mesh position={[-0.78, -0.44, 3.2]} rotation={[-Math.PI / 2, 0, -0.22]}>
        <planeGeometry args={[0.16, 4.4]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.35} depthWrite={false} />
      </mesh>
    </group>
  );
};

interface OceanSurfaceProps {
  y?: number;
  size?: number;
  reducedMotion?: boolean;
  color?: string;
}

/**
 * Minimal architectural ocean plane with smooth vertex wave undulation.
 */
export const OceanSurface: React.FC<OceanSurfaceProps> = ({
  y = -0.52,
  size = 80,
  reducedMotion = false,
  color = '#C7E2FA',
}) => {
  const meshRef = useRef<THREE.Mesh>(null);

  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(size, size, 42, 42);
    g.rotateX(-Math.PI / 2);
    return g;
  }, [size]);

  useFrame((state) => {
    if (reducedMotion || !meshRef.current) return;
    const t = state.clock.getElapsedTime();
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const wave =
        Math.sin(x * 0.28 + t * 0.95) * 0.08 +
        Math.cos(z * 0.22 + t * 0.72) * 0.06;
      pos.setY(i, wave);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} geometry={geo} position={[0, y, 0]} receiveShadow>
      <meshStandardMaterial
        color={color}
        roughness={0.22}
        metalness={0.18}
      />
    </mesh>
  );
};
