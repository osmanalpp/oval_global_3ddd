import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getCorrugatedBumpTexture } from '../textures';

interface TerminalPortModelProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  reducedMotion?: boolean;
}

/**
 * Modern architectural maritime & air cargo terminal:
 * Concrete quay apron, Ship-to-Shore (STS) gantry cranes with moving trolley,
 * organized blue & white container stacks, and a modern glazed logistics hall.
 */
export const TerminalPortModel: React.FC<TerminalPortModelProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  reducedMotion = false,
}) => {
  const trolley1Ref = useRef<THREE.Group>(null);
  const trolley2Ref = useRef<THREE.Group>(null);
  const bumpTex = useMemo(() => getCorrugatedBumpTexture(), []);

  const yardContainers = useMemo(() => {
    const colors = ['#0057FF', '#002B5B', '#FFFFFF', '#38BDF8', '#1E40AF'];
    const items: { pos: [number, number, number]; color: string }[] = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        const tiers = 1 + ((row + col) % 3);
        for (let t = 0; t < tiers; t++) {
          items.push({
            pos: [-2.6 + row * 1.45, 0.3 + t * 0.42, -3.6 + col * 1.55],
            color: colors[(row * 3 + col * 2 + t) % colors.length],
          });
        }
      }
    }
    return items;
  }, []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (trolley1Ref.current) {
      trolley1Ref.current.position.x = 1.1 + Math.sin(t * 0.55) * 1.4;
    }
    if (trolley2Ref.current) {
      trolley2Ref.current.position.x = 1.1 + Math.cos(t * 0.45) * 1.3;
    }
  });

  const renderGantryCrane = (zPos: number, trolleyRef: React.RefObject<THREE.Group>) => (
    <group position={[2.85, 0.1, zPos]}>
      {/* Four A-frame legs */}
      {[-0.65, 0.65].map((lz) =>
        [-0.55, 0.55].map((lx) => (
          <mesh key={`${lx}-${lz}`} position={[lx, 1.55, lz]} castShadow>
            <boxGeometry args={[0.14, 3.1, 0.14]} />
            <meshStandardMaterial color="#0057FF" roughness={0.32} metalness={0.3} />
          </mesh>
        ))
      )}
      {/* Crossbeams */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <boxGeometry args={[1.25, 0.14, 1.45]} />
        <meshStandardMaterial color="#002B5B" roughness={0.35} metalness={0.3} />
      </mesh>
      {/* Main Horizontal Boom extending over water */}
      <mesh position={[1.15, 2.9, 0]} castShadow>
        <boxGeometry args={[5.4, 0.24, 0.46]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.28} metalness={0.2} />
      </mesh>
      {/* Boom Royal Blue Strip */}
      <mesh position={[1.15, 3.04, 0]}>
        <boxGeometry args={[5.4, 0.07, 0.48]} />
        <meshStandardMaterial color="#0057FF" roughness={0.28} metalness={0.25} />
      </mesh>
      {/* Apex Tower & Tension Cables */}
      <mesh position={[0, 3.55, 0]} castShadow>
        <boxGeometry args={[0.22, 1.1, 1.15]} />
        <meshStandardMaterial color="#0057FF" roughness={0.3} metalness={0.28} />
      </mesh>
      {/* Animated Crane Trolley & Spreader */}
      <group ref={trolleyRef} position={[1.4, 2.7, 0]}>
        <mesh>
          <boxGeometry args={[0.45, 0.22, 0.52]} />
          <meshStandardMaterial color="#002B5B" roughness={0.35} metalness={0.35} />
        </mesh>
        {/* Cables */}
        <mesh position={[-0.14, -0.65, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 1.2, 6]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[0.14, -0.65, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 1.2, 6]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        {/* Spreader bar */}
        <mesh position={[0, -1.25, 0]}>
          <boxGeometry args={[0.52, 0.12, 0.85]} />
          <meshStandardMaterial color="#38BDF8" roughness={0.3} metalness={0.3} />
        </mesh>
      </group>
    </group>
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Concrete Quay Pier Deck */}
      <mesh position={[-1.4, -0.15, 0]} receiveShadow>
        <boxGeometry args={[10.5, 0.52, 12.6]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.85} metalness={0.05} />
      </mesh>
      {/* Quay edge safety stripe */}
      <mesh position={[3.72, 0.12, 0]}>
        <boxGeometry args={[0.24, 0.03, 12.6]} />
        <meshStandardMaterial color="#0057FF" roughness={0.5} />
      </mesh>
      {/* Subtle Architectural Yard Lane Markings */}
      {[-3.4, -1.9, -0.4, 1.1].map((x, idx) => (
        <mesh key={idx} position={[x, 0.12, 0]}>
          <boxGeometry args={[0.05, 0.01, 11.4]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.8} />
        </mesh>
      ))}

      {/* Organized Container Yard Stacks */}
      {yardContainers.map((c, idx) => (
        <mesh key={idx} position={c.pos} castShadow receiveShadow>
          <boxGeometry args={[0.62, 0.4, 1.28]} />
          <meshStandardMaterial
            color={c.color}
            roughness={0.38}
            metalness={0.2}
            bumpMap={bumpTex}
            bumpScale={0.015}
          />
        </mesh>
      ))}

      {/* Modern White & Glass Logistics Terminal Hall */}
      <group position={[-4.8, 0.1, -0.2]}>
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 1.56, 7.6]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.28} metalness={0.12} />
        </mesh>
        {/* Cantilevered architectural roof */}
        <mesh position={[0.25, 1.62, 0]} castShadow>
          <boxGeometry args={[3.2, 0.14, 8.1]} />
          <meshStandardMaterial color="#EAF2FF" roughness={0.25} metalness={0.15} />
        </mesh>
        {/* Royal blue fascia accent */}
        <mesh position={[1.82, 1.62, 0]}>
          <boxGeometry args={[0.08, 0.14, 8.1]} />
          <meshStandardMaterial color="#0057FF" roughness={0.25} metalness={0.2} />
        </mesh>
        {/* Panoramic glazing band */}
        <mesh position={[1.31, 0.92, 0]}>
          <boxGeometry args={[0.04, 0.65, 6.8]} />
          <meshStandardMaterial color="#0F3566" roughness={0.1} metalness={0.85} />
        </mesh>
      </group>

      {/* Twin Ship-to-Shore Gantry Cranes */}
      {renderGantryCrane(-2.6, trolley1Ref)}
      {renderGantryCrane(2.4, trolley2Ref)}
    </group>
  );
};
