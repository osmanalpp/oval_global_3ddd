import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface OceanGlintLayerProps {
  reducedMotion: boolean;
  /** X-axis center of the vessel wake in world coordinates (-2..+2) */
  shipCenterX: number;
}

/**
 * Subtle, physically cohesive transparent WebGL ocean surface glint & wake spray overlay.
 * Layers ultra-fine sparkling sea sunlight flecks and gentle downward-flowing bow/stern
 * spray particles directly over the full-bleed photorealistic aerial ocean image —
 * zero cutout seams and zero artificial blurry blobs.
 */
let cachedGlintTex: THREE.CanvasTexture | null = null;

function getSoftGlintTexture(): THREE.CanvasTexture {
  if (cachedGlintTex) return cachedGlintTex;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.4, 'rgba(186, 230, 253, 0.45)');
    grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedGlintTex = tex;
  return tex;
}

const OceanGlintLayer: React.FC<OceanGlintLayerProps> = ({
  reducedMotion,
  shipCenterX,
}) => {
  const glintsRef = useRef<THREE.Points>(null);
  const sprayRef = useRef<THREE.Points>(null);
  const glintTex = useMemo(() => getSoftGlintTexture(), []);

  const { glintGeo, sprayGeo, spraySpeeds } = useMemo(() => {
    // 1. Subtle sparkling sunlight ocean glints across the water
    const glintCount = 140;
    const gPos = new Float32Array(glintCount * 3);
    for (let i = 0; i < glintCount; i++) {
      gPos[i * 3] = (((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1) * 14 - 7;
      gPos[i * 3 + 1] = (((Math.cos(i * 78.233) * 23421.631) % 1 + 1) % 1) * 9 - 4.5;
      gPos[i * 3 + 2] = 0;
    }
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));

    // 2. Fine sea-spray foam motes hugging the vessel's actual wake path
    const sprayCount = 110;
    const sPos = new Float32Array(sprayCount * 3);
    const speeds = new Float32Array(sprayCount);
    for (let i = 0; i < sprayCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const spread = 0.55 + (((i * 0.618033) % 1)) * 0.85;
      sPos[i * 3] = shipCenterX + side * spread * (0.65 + (i % 5) * 0.12);
      sPos[i * 3 + 1] = (((i * 0.37) % 1)) * 8.5 - 4.25;
      sPos[i * 3 + 2] = 0.1;
      speeds[i] = 1.1 + (i % 5) * 0.32;
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));

    return { glintGeo: gGeo, sprayGeo: sGeo, spraySpeeds: speeds };
  }, [shipCenterX]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (glintsRef.current) {
      const pos = glintGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - dt * 0.55;
        if (y < -4.6) y = 4.6;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
      const mat = glintsRef.current.material as THREE.PointsMaterial;
      mat.opacity = 0.24 + Math.sin(t * 2.1) * 0.06;
    }

    if (sprayRef.current) {
      const pos = sprayGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - dt * spraySpeeds[i];
        if (y < -4.5) y = 2.6;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }
  });

  return (
    <>
      <points ref={glintsRef} geometry={glintGeo}>
        <pointsMaterial
          map={glintTex}
          color="#BAE6FD"
          size={0.14}
          transparent
          opacity={0.22}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <points ref={sprayRef} geometry={sprayGeo}>
        <pointsMaterial
          map={glintTex}
          color="#FFFFFF"
          size={0.12}
          transparent
          opacity={0.28}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
};

interface OceanWakeSceneProps {
  dpr: [number, number];
  isVisible: boolean;
  scrollProgress?: number;
  reducedMotion?: boolean;
  shipCenterX?: number;
}

export const OceanWakeScene: React.FC<OceanWakeSceneProps> = ({
  dpr,
  isVisible,
  reducedMotion = false,
  shipCenterX = 1.4,
}) => {
  return (
    <Canvas
      dpr={dpr}
      frameloop={isVisible ? 'always' : 'never'}
      camera={{ position: [0, 0, 7], fov: 50 }}
      gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
      className="pointer-events-none h-full w-full"
    >
      <OceanGlintLayer reducedMotion={reducedMotion} shipCenterX={shipCenterX} />
    </Canvas>
  );
};
