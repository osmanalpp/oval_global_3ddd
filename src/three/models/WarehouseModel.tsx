import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface WarehouseModelProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** 0 = closed architectural building, 1 = full cutaway interior reveal */
  cutawayProgress?: number;
  reducedMotion?: boolean;
}

/**
 * Interactive isometric 3D warehouse with smooth architectural cutaway animation.
 * Reveals organized multi-tier storage racks, palletized cargo, an animated electric
 * forklift/AGV, conveyor belt, and exterior loading dock containers.
 */
export const WarehouseModel: React.FC<WarehouseModelProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  cutawayProgress = 0.85,
  reducedMotion = false,
}) => {
  const roofGroupRef = useRef<THREE.Group>(null);
  const frontWallRef = useRef<THREE.Group>(null);
  const agvRef = useRef<THREE.Group>(null);
  const smoothCutaway = useRef(cutawayProgress);

  // Organized pallet inventory across 3 aisles
  const pallets = useMemo(() => {
    const colors = ['#0057FF', '#38BDF8', '#002B5B', '#CBD5E1', '#60A5FA'];
    const items: { pos: [number, number, number]; color: string; size: [number, number, number] }[] = [];
    const rackRowsZ = [-2.25, -0.75, 1.55];
    const baysX = [-2.7, -1.65, -0.6, 0.45, 1.5];

    rackRowsZ.forEach((z, rIdx) => {
      baysX.forEach((x, bIdx) => {
        for (let level = 0; level < 3; level++) {
          if ((rIdx + bIdx + level) % 7 === 0) continue; // natural realistic empty slots
          items.push({
            pos: [x, 0.35 + level * 0.72, z],
            color: colors[(rIdx * 5 + bIdx * 3 + level) % colors.length],
            size: [0.76, 0.46, 0.56],
          });
        }
      });
    });

    return items;
  }, []);

  useFrame((state, delta) => {
    // Smoothly interpolate cutaway progress
    const target = cutawayProgress;
    smoothCutaway.current = THREE.MathUtils.lerp(
      smoothCutaway.current,
      target,
      reducedMotion ? 1 : Math.min(1, delta * 4.5)
    );

    const p = smoothCutaway.current;

    if (roofGroupRef.current) {
      roofGroupRef.current.position.y = 2.8 + p * 2.4;
      roofGroupRef.current.scale.setScalar(Math.max(0.001, 1 - p * 0.12));
      roofGroupRef.current.visible = p < 0.96;
    }

    if (frontWallRef.current) {
      frontWallRef.current.position.z = 3.15 + p * 1.4;
      frontWallRef.current.position.y = -p * 0.35;
      frontWallRef.current.visible = p < 0.92;
    }

    // Animated electric forklift / AGV moving cleanly along the main logistics aisle
    if (!reducedMotion && agvRef.current) {
      const t = state.clock.getElapsedTime();
      const xPos = Math.sin(t * 0.55) * 2.4;
      agvRef.current.position.x = xPos;
      agvRef.current.rotation.y = Math.cos(t * 0.55) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    }
  });

  const wallOpacity = Math.max(0.05, 1 - cutawayProgress * 0.95);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Architectural Foundation Slab */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[9.2, 0.24, 7.2]} />
        <meshStandardMaterial color="#E8F0FA" roughness={0.85} metalness={0.05} />
      </mesh>

      {/* Clean Interior Epoxy Floor */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[8.4, 0.04, 6.2]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.6} metalness={0.08} />
      </mesh>

      {/* Main Aisle Safety Floor Markings */}
      <mesh position={[-0.4, 0.055, 0.42]}>
        <boxGeometry args={[6.8, 0.01, 0.06]} />
        <meshStandardMaterial color="#0057FF" roughness={0.4} />
      </mesh>
      <mesh position={[-0.4, 0.055, 0.98]}>
        <boxGeometry args={[6.8, 0.01, 0.06]} />
        <meshStandardMaterial color="#0057FF" roughness={0.4} />
      </mesh>

      {/* Permanent Back & Left Architectural Walls */}
      <mesh position={[0, 1.4, -3.12]} castShadow receiveShadow>
        <boxGeometry args={[8.5, 2.75, 0.16]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} metalness={0.08} />
      </mesh>
      <mesh position={[-4.2, 1.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 2.75, 6.4]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} metalness={0.08} />
      </mesh>
      {/* Royal Blue Architectural Brand Band on Back Wall */}
      <mesh position={[0, 2.52, -3.02]}>
        <boxGeometry args={[8.35, 0.26, 0.04]} />
        <meshStandardMaterial color="#0057FF" roughness={0.28} metalness={0.15} />
      </mesh>

      {/* Loading Dock Bays on Right Wall */}
      <mesh position={[4.2, 1.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 1.85, 6.4]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.35} metalness={0.1} />
      </mesh>
      {[-1.7, 0.5, 2.2].map((z, idx) => (
        <group key={idx} position={[4.22, 0.52, z]}>
          <mesh>
            <boxGeometry args={[0.18, 1.0, 1.05]} />
            <meshStandardMaterial color="#002B5B" roughness={0.45} metalness={0.25} />
          </mesh>
          {/* Docked Exterior Cargo Container */}
          {idx < 2 && (
            <mesh position={[1.05, 0.05, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.85, 0.96, 0.95]} />
              <meshStandardMaterial
                color={idx === 0 ? '#0057FF' : '#002B5B'}
                roughness={0.38}
                metalness={0.2}
              />
            </mesh>
          )}
        </group>
      ))}

      {/* Multi-Tier Industrial Storage Rack Frames */}
      {[-2.25, -0.75, 1.55].map((z, rIdx) => (
        <group key={rIdx} position={[-0.6, 0, z]}>
          {/* Uprights */}
          {[-2.65, -1.6, -0.55, 0.5, 1.55, 2.6].map((x, uIdx) => (
            <React.Fragment key={uIdx}>
              <mesh position={[x, 1.15, -0.32]} castShadow>
                <boxGeometry args={[0.06, 2.3, 0.06]} />
                <meshStandardMaterial color="#002B5B" roughness={0.4} metalness={0.5} />
              </mesh>
              <mesh position={[x, 1.15, 0.32]} castShadow>
                <boxGeometry args={[0.06, 2.3, 0.06]} />
                <meshStandardMaterial color="#002B5B" roughness={0.4} metalness={0.5} />
              </mesh>
            </React.Fragment>
          ))}
          {/* Horizontal shelf beams */}
          {[0.12, 0.84, 1.56, 2.24].map((y, lIdx) => (
            <React.Fragment key={lIdx}>
              <mesh position={[0, y, -0.32]}>
                <boxGeometry args={[5.3, 0.05, 0.05]} />
                <meshStandardMaterial color="#38BDF8" roughness={0.35} metalness={0.4} />
              </mesh>
              <mesh position={[0, y, 0.32]}>
                <boxGeometry args={[5.3, 0.05, 0.05]} />
                <meshStandardMaterial color="#38BDF8" roughness={0.35} metalness={0.4} />
              </mesh>
            </React.Fragment>
          ))}
        </group>
      ))}

      {/* Palletized Cargo Units */}
      {pallets.map((p, idx) => (
        <group key={idx} position={p.pos}>
          {/* Pallet base */}
          <mesh position={[0, -0.22, 0]}>
            <boxGeometry args={[p.size[0] + 0.04, 0.06, p.size[2] + 0.04]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.75} />
          </mesh>
          {/* Cargo box */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={p.size} />
            <meshStandardMaterial color={p.color} roughness={0.35} metalness={0.14} />
          </mesh>
        </group>
      ))}

      {/* Outbound Sorting Conveyor Belt */}
      <group position={[2.85, 0.32, -0.6]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.68, 0.12, 4.4]} />
          <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.4} />
        </mesh>
        {[-1.5, -0.4, 0.8, 1.7].map((cz, i) => (
          <mesh key={i} position={[0, 0.24, cz]} castShadow>
            <boxGeometry args={[0.42, 0.34, 0.42]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#0057FF' : '#EAF2FF'} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Animated Electric Forklift / AGV */}
      <group ref={agvRef} position={[0, 0.24, 0.7]}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.34, 0.82]} />
          <meshStandardMaterial color="#0057FF" roughness={0.3} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.38, -0.08]} castShadow>
          <boxGeometry args={[0.48, 0.46, 0.5]} />
          <meshStandardMaterial color="#002B5B" roughness={0.3} metalness={0.3} />
        </mesh>
        {/* Mast & Carried Pallet */}
        <mesh position={[0, 0.34, 0.48]}>
          <boxGeometry args={[0.38, 0.72, 0.06]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.14, 0.74]} castShadow>
          <boxGeometry args={[0.44, 0.36, 0.44]} />
          <meshStandardMaterial color="#38BDF8" roughness={0.35} />
        </mesh>
      </group>

      {/* Cutaway Animated Roof Assembly */}
      <group ref={roofGroupRef} position={[0, 2.8, 0]}>
        <mesh castShadow>
          <boxGeometry args={[8.7, 0.16, 6.5]} />
          <meshStandardMaterial
            color="#FFFFFF"
            roughness={0.3}
            metalness={0.12}
            transparent
            opacity={wallOpacity}
          />
        </mesh>
        {/* Architectural Skylight Strips */}
        {[-2.2, 0, 2.2].map((sx, idx) => (
          <mesh key={idx} position={[sx, 0.1, 0]}>
            <boxGeometry args={[1.1, 0.06, 5.2]} />
            <meshStandardMaterial
              color="#38BDF8"
              roughness={0.15}
              metalness={0.4}
              transparent
              opacity={wallOpacity * 0.85}
            />
          </mesh>
        ))}
      </group>

      {/* Cutaway Animated Front Facade Wall */}
      <group ref={frontWallRef} position={[0, 1.4, 3.15]}>
        <mesh>
          <boxGeometry args={[8.5, 2.75, 0.14]} />
          <meshStandardMaterial
            color="#F8FAFC"
            roughness={0.35}
            metalness={0.1}
            transparent
            opacity={wallOpacity}
          />
        </mesh>
        <mesh position={[0, 0.9, 0.08]}>
          <boxGeometry args={[7.8, 0.24, 0.04]} />
          <meshStandardMaterial
            color="#0057FF"
            transparent
            opacity={wallOpacity}
          />
        </mesh>
      </group>
    </group>
  );
};
