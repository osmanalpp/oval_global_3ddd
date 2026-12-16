import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AtmosphericLayerProps {
  reducedMotion: boolean;
}

/**
 * Lightweight transparent WebGL atmospheric layer rendered over the Hero:
 * subtle floating blue/white spatial telemetry particles + sweeping royal-blue flight arc
 * with a glowing pulse bead so the hero feels alive at 60fps.
 */
const AtmosphericLayer: React.FC<AtmosphericLayerProps> = ({ reducedMotion }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  const { particleGeo, arcGeo, arcCurve } = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 14 - 4;
      positions[i * 3 + 1] = (Math.cos(i * 78.233) * 23421.631 % 1) * 8 - 4;
      positions[i * 3 + 2] = -2 - (i % 5) * 0.6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.8, -2.4, -1.5),
      new THREE.Vector3(2.2, -0.3, -1.0),
      new THREE.Vector3(5.6, 1.3, -0.5),
      new THREE.Vector3(9.2, 2.5, 0),
    ]);
    const aGeo = new THREE.TubeGeometry(curve, 64, 0.012, 8, false);

    return { particleGeo: pGeo, arcGeo: aGeo, arcCurve: curve };
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.015;
      pointsRef.current.position.y = Math.sin(t * 0.35) * 0.14;
    }
    if (pulseRef.current) {
      const p = (t * 0.16) % 1;
      pulseRef.current.position.copy(arcCurve.getPointAt(p));
    }
  });

  return (
    <>
      <points ref={pointsRef} geometry={particleGeo}>
        <pointsMaterial
          color="#0057FF"
          size={0.055}
          transparent
          opacity={0.28}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
      <mesh geometry={arcGeo}>
        <meshBasicMaterial color="#0057FF" transparent opacity={0.18} />
      </mesh>
      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.065, 12, 12]} />
        <meshBasicMaterial color="#38BDF8" />
      </mesh>
    </>
  );
};

interface HeroAtmosphereCanvasProps {
  isVisible: boolean;
  reducedMotion: boolean;
}

export const HeroAtmosphereCanvas: React.FC<HeroAtmosphereCanvasProps> = ({
  isVisible,
  reducedMotion,
}) => (
  <Canvas
    dpr={[1, 1.5]}
    frameloop={isVisible ? 'always' : 'never'}
    camera={{ position: [0, 0, 6.5], fov: 42 }}
    gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
    className="h-full w-full pointer-events-none"
  >
    <AtmosphericLayer reducedMotion={reducedMotion} />
  </Canvas>
);
