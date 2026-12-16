import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

let cachedCloudSpriteTex: THREE.CanvasTexture | null = null;

function getCloudSpriteTexture(): THREE.CanvasTexture {
  if (cachedCloudSpriteTex) return cachedCloudSpriteTex;
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.35, 'rgba(238, 246, 255, 0.48)');
    grad.addColorStop(0.7, 'rgba(219, 236, 255, 0.12)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedCloudSpriteTex = tex;
  return tex;
}

interface AirTunnelInnerProps {
  approachProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

const AirTunnelInner: React.FC<AirTunnelInnerProps> = ({
  approachProgressRef,
  reducedMotion,
}) => {
  const streaksRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Group>(null);
  const cloudTex = useMemo(() => getCloudSpriteTexture(), []);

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
    for (let i = 0; i < 48; i++) {
      const angle = (i / 48) * Math.PI * 2 + (i % 5) * 0.27;
      const radius = 2.1 + ((i * 1.618) % 1) * 5.0;
      const x = Math.cos(angle) * radius * 1.35;
      const y = Math.sin(angle) * radius * 0.85;
      const z = -22 + ((i * 0.73) % 1) * 26;
      list.push({
        x,
        y,
        z,
        len: 1.5 + (i % 4) * 0.75,
        speed: 12 + (i % 5) * 3.4,
        color: i % 5 === 0 ? '#0057FF' : i % 3 === 0 ? '#38BDF8' : '#FFFFFF',
        opacity: i % 5 === 0 ? 0.34 : 0.46,
      });
    }
    return list;
  }, []);

  const cloudPuffs = useMemo(() => {
    const items: {
      x: number;
      y: number;
      z: number;
      scaleX: number;
      scaleY: number;
      speed: number;
    }[] = [];
    for (let i = 0; i < 12; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (2.6 + ((i * 0.618) % 1) * 4.5);
      const y = -2.5 + ((i * 0.37) % 1) * 4.8;
      const z = -18 + (i / 12) * 22;
      items.push({
        x,
        y,
        z,
        scaleX: 4.8 + (i % 4) * 1.3,
        scaleY: 2.2 + (i % 3) * 0.7,
        speed: 5.0 + (i % 4) * 1.4,
      });
    }
    return items;
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const speedBoost = 1 + (approachProgressRef.current || 0) * 1.45;

    if (streaksRef.current) {
      const children = streaksRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const mesh = children[i];
        const cfg = streaks[i];
        if (!mesh || !cfg) continue;
        mesh.position.z += dt * cfg.speed * speedBoost;
        if (mesh.position.z > 5.5) mesh.position.z = -22;
      }
    }

    if (cloudsRef.current) {
      const children = cloudsRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const sprite = children[i] as THREE.Sprite;
        const cfg = cloudPuffs[i];
        if (!sprite || !cfg) continue;
        sprite.position.z += dt * cfg.speed * speedBoost;
        if (sprite.position.z > 4.5) sprite.position.z = -18;
        const mat = sprite.material as THREE.SpriteMaterial;
        const fadeIn = THREE.MathUtils.smoothstep(sprite.position.z, -18, -10);
        const fadeOut = 1 - THREE.MathUtils.smoothstep(sprite.position.z, 0.5, 4.5);
        mat.opacity = 0.4 * fadeIn * fadeOut;
      }
    }
  });

  return (
    <>
      <group ref={streaksRef}>
        {streaks.map((s, idx) => (
          <mesh key={idx} position={[s.x, s.y, s.z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.008, 0.002, s.len, 4]} />
            <meshBasicMaterial color={s.color} transparent opacity={s.opacity} depthWrite={false} />
          </mesh>
        ))}
      </group>
      <group ref={cloudsRef}>
        {cloudPuffs.map((c, idx) => (
          <sprite key={idx} position={[c.x, c.y, c.z]} scale={[c.scaleX, c.scaleY, 1]}>
            <spriteMaterial map={cloudTex} transparent opacity={0.32} depthWrite={false} />
          </sprite>
        ))}
      </group>
    </>
  );
};

interface AirTunnelCanvasProps {
  dpr: [number, number];
  isVisible: boolean;
  approachProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

export const AirTunnelCanvas: React.FC<AirTunnelCanvasProps> = ({
  dpr,
  isVisible,
  approachProgressRef,
  reducedMotion,
}) => (
  <Canvas
    dpr={dpr}
    frameloop={isVisible ? 'always' : 'never'}
    camera={{ position: [0, 0, 5.2], fov: 58, near: 0.1, far: 45 }}
    gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
    className="pointer-events-none h-full w-full"
  >
    <AirTunnelInner approachProgressRef={approachProgressRef} reducedMotion={reducedMotion} />
  </Canvas>
);
