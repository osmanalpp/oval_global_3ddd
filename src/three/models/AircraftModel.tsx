import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface AircraftModelProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  animateFlight?: boolean;
  reducedMotion?: boolean;
  showContrails?: boolean;
}

/**
 * Architectural wide-body cargo freighter aircraft (OVAL GLOBAL white & royal blue livery).
 * Engineered procedurally with swept wings, curved winglets, twin turbofan engines,
 * sculpted nose radome, cockpit glazing, and rotating engine fans.
 */
export const AircraftModel: React.FC<AircraftModelProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  animateFlight = true,
  reducedMotion = false,
  showContrails = true,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const fanLeftRef = useRef<THREE.Group>(null);
  const fanRightRef = useRef<THREE.Group>(null);

  // Swept wing geometry using ExtrudeGeometry for crisp airfoil-like taper
  const { leftWingGeo, rightWingGeo, tailFinGeo, leftStabGeo, rightStabGeo } = useMemo(() => {
    const buildWing = (side: 1 | -1) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.95);
      shape.lineTo(0, -0.85);
      shape.lineTo(side * 4.4, -2.05);
      shape.lineTo(side * 4.55, -1.65);
      shape.lineTo(side * 0.25, 0.95);
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.05,
        bevelSegments: 2,
      });
      geo.rotateX(Math.PI / 2);
      return geo;
    };

    const buildStab = (side: 1 | -1) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.45);
      shape.lineTo(0, -0.35);
      shape.lineTo(side * 1.65, -0.95);
      shape.lineTo(side * 1.72, -0.68);
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.03,
        bevelSegments: 2,
      });
      geo.rotateX(Math.PI / 2);
      return geo;
    };

    // Vertical stabilizer fin
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0);
    finShape.lineTo(1.75, 0);
    finShape.lineTo(2.45, 1.85);
    finShape.lineTo(1.65, 1.85);
    finShape.closePath();

    const finGeo = new THREE.ExtrudeGeometry(finShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    finGeo.translate(-1.0, 0, -0.06);
    finGeo.rotateY(Math.PI / 2);

    return {
      leftWingGeo: buildWing(-1),
      rightWingGeo: buildWing(1),
      tailFinGeo: finGeo,
      leftStabGeo: buildStab(-1),
      rightStabGeo: buildStab(1),
    };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (!reducedMotion) {
      if (fanLeftRef.current) fanLeftRef.current.rotation.z += delta * 14;
      if (fanRightRef.current) fanRightRef.current.rotation.z -= delta * 14;

      if (animateFlight && rootRef.current) {
        rootRef.current.position.y = position[1] + Math.sin(t * 1.1) * 0.12;
        rootRef.current.rotation.z = rotation[2] + Math.sin(t * 0.75) * 0.035;
        rootRef.current.rotation.x = rotation[0] + Math.cos(t * 0.65) * 0.015;
      }
    }
  });

  const renderEngine = (side: -1 | 1, fanRef: React.RefObject<THREE.Group>) => (
    <group position={[side * 1.65, -0.32, 0.35]}>
      {/* Pylon */}
      <mesh position={[0, 0.24, -0.1]} castShadow>
        <boxGeometry args={[0.14, 0.34, 0.9]} />
        <meshStandardMaterial color="#E2ECF8" roughness={0.35} metalness={0.35} />
      </mesh>
      {/* Nacelle outer cowling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.37, 0.33, 1.38, 24]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.22} metalness={0.25} />
      </mesh>
      {/* Royal blue engine brand accent ring */}
      <mesh position={[0, 0, -0.15]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.378, 0.36, 0.42, 24]} />
        <meshStandardMaterial color="#0057FF" roughness={0.28} metalness={0.2} />
      </mesh>
      {/* Metallic intake lip */}
      <mesh position={[0, 0, 0.69]}>
        <torusGeometry args={[0.345, 0.035, 12, 28]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.18} metalness={0.85} />
      </mesh>
      {/* Dark interior turbine bore */}
      <mesh position={[0, 0, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.31, 0.31, 0.12, 20]} />
        <meshStandardMaterial color="#0A192F" roughness={0.6} metalness={0.4} />
      </mesh>
      {/* Spinning turbofan blades */}
      <group ref={fanRef} position={[0, 0, 0.61]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.09, 0.22, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.7} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((b) => (
          <mesh key={b} rotation={[0, 0, (b * Math.PI) / 3]}>
            <boxGeometry args={[0.04, 0.56, 0.02]} />
            <meshStandardMaterial color="#64748B" roughness={0.35} metalness={0.75} />
          </mesh>
        ))}
      </group>
      {/* Exhaust core nozzle */}
      <mesh position={[0, 0, -0.78]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.24, 0.16, 0.34, 20]} />
        <meshStandardMaterial color="#475569" roughness={0.3} metalness={0.85} />
      </mesh>
    </group>
  );

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      {/* Main cylindrical fuselage (points along +Z) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.56, 0.56, 6.2, 32]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.22} metalness={0.14} />
      </mesh>

      {/* Deep navy lower belly fairing */}
      <mesh position={[0, -0.18, 0.15]} scale={[0.98, 0.72, 1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.54, 0.54, 5.5, 28]} />
        <meshStandardMaterial color="#002B5B" roughness={0.32} metalness={0.22} />
      </mesh>

      {/* Royal blue aerodynamic cheatline stripes on both sides */}
      <mesh position={[0.545, 0.05, -0.1]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[5.9, 0.11, 0.04]} />
        <meshStandardMaterial color="#0057FF" roughness={0.25} metalness={0.18} />
      </mesh>
      <mesh position={[-0.545, 0.05, -0.1]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[5.9, 0.11, 0.04]} />
        <meshStandardMaterial color="#0057FF" roughness={0.25} metalness={0.18} />
      </mesh>
      {/* Sky blue accent pinstripe */}
      <mesh position={[0.55, 0.14, -0.25]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[5.2, 0.04, 0.03]} />
        <meshStandardMaterial color="#38BDF8" roughness={0.2} metalness={0.2} />
      </mesh>
      <mesh position={[-0.55, 0.14, -0.25]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[5.2, 0.04, 0.03]} />
        <meshStandardMaterial color="#38BDF8" roughness={0.2} metalness={0.2} />
      </mesh>

      {/* Sculpted aerodynamic nose cone */}
      <mesh position={[0, -0.02, 3.1]} scale={[1, 0.96, 2.2]} castShadow>
        <sphereGeometry args={[0.56, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.14} />
      </mesh>
      <mesh position={[0, -0.02, 3.1]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 2.2, 0.96]} castShadow>
        <sphereGeometry args={[0.56, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.14} />
      </mesh>

      {/* Cockpit wrap-around dark glass */}
      <mesh position={[0, 0.21, 3.45]} rotation={[0.25, 0, 0]} scale={[1.02, 0.55, 0.95]}>
        <sphereGeometry args={[0.45, 24, 16, -Math.PI * 0.42, Math.PI * 0.84, 0.35, 0.45]} />
        <meshStandardMaterial color="#071933" roughness={0.08} metalness={0.9} />
      </mesh>

      {/* Tapered tailcone */}
      <mesh position={[0, 0.08, -4.15]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.55, 2.2, 28]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.24} metalness={0.14} />
      </mesh>

      {/* Wing-body fairing */}
      <mesh position={[0, -0.35, 0.2]} scale={[1.25, 0.55, 2.6]}>
        <sphereGeometry args={[0.55, 20, 16]} />
        <meshStandardMaterial color="#EAF2FF" roughness={0.32} metalness={0.18} />
      </mesh>

      {/* Left & Right Swept Main Wings */}
      <mesh
        geometry={leftWingGeo}
        position={[-0.3, -0.08, 0.6]}
        rotation={[0, 0, -0.05]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#F8FAFC" roughness={0.26} metalness={0.24} />
      </mesh>
      <mesh
        geometry={rightWingGeo}
        position={[0.3, -0.08, 0.6]}
        rotation={[0, 0, 0.05]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#F8FAFC" roughness={0.26} metalness={0.24} />
      </mesh>

      {/* Swept Royal Blue Winglets (flush with swept wingtips) */}
      <mesh position={[-4.72, 0.34, -1.22]} rotation={[-0.22, 0, 0.22]} castShadow>
        <boxGeometry args={[0.07, 0.66, 0.42]} />
        <meshStandardMaterial color="#0057FF" roughness={0.24} metalness={0.22} />
      </mesh>
      <mesh position={[4.72, 0.34, -1.22]} rotation={[-0.22, 0, -0.22]} castShadow>
        <boxGeometry args={[0.07, 0.66, 0.42]} />
        <meshStandardMaterial color="#0057FF" roughness={0.24} metalness={0.22} />
      </mesh>

      {/* Vertical Tail Stabilizer (OVAL GLOBAL Royal Blue & Navy) */}
      <mesh geometry={tailFinGeo} position={[0, 0.35, -3.55]} castShadow>
        <meshStandardMaterial color="#0057FF" roughness={0.25} metalness={0.2} />
      </mesh>
      {/* Tail orbital white oval graphic */}
      <mesh position={[0.095, 1.38, -3.95]} rotation={[0, Math.PI / 2, -0.3]}>
        <torusGeometry args={[0.28, 0.04, 10, 28]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.1} />
      </mesh>
      <mesh position={[-0.095, 1.38, -3.95]} rotation={[0, Math.PI / 2, -0.3]}>
        <torusGeometry args={[0.28, 0.04, 10, 28]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.1} />
      </mesh>

      {/* Horizontal Tail Stabilizers */}
      <mesh geometry={leftStabGeo} position={[-0.12, 0.2, -3.95]} rotation={[0, 0, -0.04]} castShadow>
        <meshStandardMaterial color="#F1F5F9" roughness={0.26} metalness={0.22} />
      </mesh>
      <mesh geometry={rightStabGeo} position={[0.12, 0.2, -3.95]} rotation={[0, 0, 0.04]} castShadow>
        <meshStandardMaterial color="#F1F5F9" roughness={0.26} metalness={0.22} />
      </mesh>

      {/* Twin High-Bypass Turbofan Engines */}
      {renderEngine(-1, fanLeftRef)}
      {renderEngine(1, fanRightRef)}

      {/* Subtle wingtip navigation beacons */}
      <mesh position={[-4.76, 0.14, -1.25]}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshBasicMaterial color="#38BDF8" />
      </mesh>
      <mesh position={[4.76, 0.14, -1.25]}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshBasicMaterial color="#38BDF8" />
      </mesh>

      {/* Subtle architectural slipstream / contrails */}
      {showContrails && (
        <>
          <mesh position={[-1.65, -0.32, -3.9]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.16, 6.2, 10]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.28} depthWrite={false} />
          </mesh>
          <mesh position={[1.65, -0.32, -3.9]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.16, 6.2, 10]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.28} depthWrite={false} />
          </mesh>
        </>
      )}
    </group>
  );
};
