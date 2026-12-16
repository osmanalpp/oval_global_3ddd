import React, { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AircraftModel } from '../models/AircraftModel';
import { ContainerShipModel, OceanSurface } from '../models/ContainerShipModel';
import { TerminalPortModel } from '../models/TerminalPortModel';
import { SceneLighting } from '../components/SceneLighting';
import { CloudLayer } from '../components/CloudLayer';
import { DeviceTier } from '../../hooks/useDeviceTier';

interface HeroSceneContentProps {
  tier: DeviceTier;
  reducedMotion: boolean;
}

const HeroSceneContent: React.FC<HeroSceneContentProps> = ({ tier, reducedMotion }) => {
  const { camera } = useThree();
  const aircraftGroupRef = useRef<THREE.Group>(null);
  const shipGroupRef = useRef<THREE.Group>(null);
  const pointerSmooth = useRef({ x: 0, y: 0 });

  const baseCamPos =
    tier === 'mobile'
      ? new THREE.Vector3(2.2, 4.8, 13.8)
      : new THREE.Vector3(3.4, 5.1, 12.6);
  const lookTarget =
    tier === 'mobile'
      ? new THREE.Vector3(0.4, 1.3, 0)
      : new THREE.Vector3(-1.3, 1.5, 0.2);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // Subtle mouse-driven camera parallax on desktop
    if (!reducedMotion && tier === 'desktop') {
      pointerSmooth.current.x = THREE.MathUtils.lerp(
        pointerSmooth.current.x,
        state.pointer.x * 0.9,
        0.04
      );
      pointerSmooth.current.y = THREE.MathUtils.lerp(
        pointerSmooth.current.y,
        state.pointer.y * 0.45,
        0.04
      );
    } else {
      pointerSmooth.current.x = 0;
      pointerSmooth.current.y = 0;
    }

    camera.position.set(
      baseCamPos.x + pointerSmooth.current.x,
      baseCamPos.y + pointerSmooth.current.y,
      baseCamPos.z
    );
    camera.lookAt(lookTarget);

    // Slow, natural cargo aircraft cruise gliding across the right/upper-right composition
    if (aircraftGroupRef.current && !reducedMotion) {
      const baseX = tier === 'mobile' ? 1.2 : 3.35;
      aircraftGroupRef.current.position.x = baseX + Math.sin(t * 0.22) * 0.55;
      aircraftGroupRef.current.position.z = 0.7 + Math.cos(t * 0.18) * 0.65;
    }

    // Gentle forward drift of the container vessel below
    if (shipGroupRef.current && !reducedMotion) {
      shipGroupRef.current.position.z = -1.6 + Math.sin(t * 0.14) * 1.1;
    }
  });

  return (
    <>
      <color attach="background" args={['#EDF5FF']} />
      <fog attach="fog" args={['#EDF5FF', 17, 46]} />

      <SceneLighting variant="daylight" />

      {/* Crisp Atmospheric Cloud Layer */}
      <CloudLayer
        count={tier === 'mobile' ? 4 : 9}
        yRange={[1.8, 5.2]}
        spread={26}
        speed={0.22}
        opacity={0.76}
        reducedMotion={reducedMotion}
      />

      {/* Hero Wide-Body Freighter Aircraft in Elevated Flight */}
      <group
        ref={aircraftGroupRef}
        position={[tier === 'mobile' ? 1.2 : 3.35, tier === 'mobile' ? 3.3 : 3.55, 0.7]}
        rotation={[0.04, -0.78, -0.08]}
      >
        <AircraftModel
          scale={tier === 'mobile' ? 0.56 : 0.72}
          animateFlight
          reducedMotion={reducedMotion}
          showContrails
        />
      </group>

      {/* Architectural Subtle Flight Trajectory Ribbon */}
      <mesh position={[1.4, 2.7, -1.2]} rotation={[0.1, -0.78, 0]}>
        <torusGeometry args={[6.8, 0.015, 8, 96, Math.PI * 0.6]} />
        <meshBasicMaterial color="#0057FF" transparent opacity={0.22} />
      </mesh>

      {/* Modern Container Logistics Terminal Below */}
      <TerminalPortModel
        position={[tier === 'mobile' ? -1.4 : -0.6, -1.7, -3.5]}
        rotation={[0, 0.22, 0]}
        scale={0.62}
        reducedMotion={reducedMotion}
      />

      {/* Large Container Vessel Gliding Past the Terminal */}
      <group
        ref={shipGroupRef}
        position={[tier === 'mobile' ? 2.4 : 4.2, -1.72, -1.6]}
        rotation={[0, 0.22, 0]}
      >
        <ContainerShipModel
          scale={0.68}
          animateMotion
          reducedMotion={reducedMotion}
          simplified={tier === 'mobile'}
        />
      </group>

      {/* Minimal Pale-Blue Architectural Ocean Surface */}
      <OceanSurface
        y={-2.18}
        size={90}
        color="#D6EAFF"
        reducedMotion={reducedMotion}
      />
    </>
  );
};

interface HeroSceneProps {
  tier: DeviceTier;
  dpr: [number, number];
  isVisible: boolean;
  reducedMotion: boolean;
}

export const HeroScene: React.FC<HeroSceneProps> = ({
  tier,
  dpr,
  isVisible,
  reducedMotion,
}) => {
  return (
    <Canvas
      shadows={tier !== 'mobile'}
      dpr={dpr}
      frameloop={isVisible ? 'always' : 'never'}
      camera={{ fov: 40, near: 0.1, far: 120, position: [3.4, 5.1, 12.6] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <HeroSceneContent tier={tier} reducedMotion={reducedMotion} />
    </Canvas>
  );
};
