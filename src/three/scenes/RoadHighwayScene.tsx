import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

let cachedAsphaltTex: THREE.CanvasTexture | null = null;

function getAsphaltTexture(): THREE.CanvasTexture {
  if (cachedAsphaltTex) return cachedAsphaltTex;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#1E2D45';
    ctx.fillRect(0, 0, size, size);

    const drawTrack = (x: number, w: number, alpha: number) => {
      const grad = ctx.createLinearGradient(x - w, 0, x + w, 0);
      grad.addColorStop(0, 'rgba(9, 17, 32, 0)');
      grad.addColorStop(0.5, `rgba(9, 17, 32, ${alpha})`);
      grad.addColorStop(1, 'rgba(9, 17, 32, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - w, 0, w * 2, size);
    };
    drawTrack(size * 0.24, 24, 0.22);
    drawTrack(size * 0.36, 24, 0.22);
    drawTrack(size * 0.64, 26, 0.28);
    drawTrack(size * 0.80, 26, 0.28);

    for (let i = 0; i < 6500; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 24634.6345) % 1;
      const px = Math.abs(x) * size;
      const py = Math.abs(y) * size;
      const bright = i % 3 === 0;
      ctx.fillStyle = bright ? 'rgba(226, 238, 255, 0.06)' : 'rgba(6, 13, 25, 0.14)';
      ctx.fillRect(px, py, 2, 2);
    }

    ctx.fillStyle = 'rgba(10, 18, 32, 0.25)';
    ctx.fillRect(0, size - 3, size, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 18);
  tex.needsUpdate = true;
  cachedAsphaltTex = tex;
  return tex;
}

interface RoadHighwayInnerProps {
  roadProgressRef: React.MutableRefObject<number>;
  truckOverlayRef?: React.RefObject<HTMLDivElement>;
  reducedMotion: boolean;
}

/**
 * 3D Isometric Architectural 2-Lane Elevated Highway Viaduct for Act 03.
 * Projects the truck's exact 3D lane coordinates directly through the Three.js
 * camera into screen space every frame, guaranteeing the truck stays 100% locked
 * inside its dedicated right-hand driving lane at EVERY desktop/widescreen/4K ratio.
 */
const RoadHighwayInner: React.FC<RoadHighwayInnerProps> = ({
  roadProgressRef,
  truckOverlayRef,
  reducedMotion,
}) => {
  const { camera, size } = useThree();
  const viaductRef = useRef<THREE.Group>(null);
  const dashesRef = useRef<THREE.Group>(null);
  const mastsRef = useRef<THREE.Group>(null);
  const piersRef = useRef<THREE.Group>(null);
  const gridGroupRef = useRef<THREE.Group>(null);
  const ambientOffsetRef = useRef(0);
  const asphaltTex = useMemo(() => getAsphaltTexture(), []);

  // Reusable scratch vectors (zero per-frame GC allocations)
  const vCenter = useMemo(() => new THREE.Vector3(), []);
  const vFront = useMemo(() => new THREE.Vector3(), []);
  const vBack = useMemo(() => new THREE.Vector3(), []);

  const dashPositions = useMemo(
    () => Array.from({ length: 30 }, (_, i) => -48 + i * 3.4),
    []
  );

  const mastPositions = useMemo(
    () => Array.from({ length: 8 }, (_, i) => -44 + i * 13),
    []
  );

  const pierPositions = useMemo(
    () => Array.from({ length: 9 }, (_, i) => -40 + i * 10),
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const scrollP = roadProgressRef.current || 0;

    if (!reducedMotion) {
      ambientOffsetRef.current += dt * 5.2;
    }

    const travel = scrollP * 54 + ambientOffsetRef.current;

    // Scroll asphalt grain seamlessly in sync with lane dashes
    asphaltTex.offset.y = -(travel / 6.2);

    if (dashesRef.current) {
      const children = dashesRef.current.children;
      const span = 30 * 3.4;
      for (let i = 0; i < children.length; i++) {
        const mesh = children[i];
        if (!mesh) continue;
        const base = dashPositions[i];
        const wrapped = (((base - travel + 48) % span) + span) % span - 48;
        mesh.position.z = wrapped;
      }
    }

    if (mastsRef.current) {
      const children = mastsRef.current.children;
      const span = 8 * 13;
      for (let i = 0; i < children.length; i++) {
        const grp = children[i];
        if (!grp) continue;
        const base = mastPositions[i];
        const wrapped = (((base - travel + 44) % span) + span) % span - 44;
        grp.position.z = wrapped;
      }
    }

    if (piersRef.current) {
      const children = piersRef.current.children;
      const span = 9 * 10;
      for (let i = 0; i < children.length; i++) {
        const grp = children[i];
        if (!grp) continue;
        const base = pierPositions[i];
        const wrapped = (((base - travel + 40) % span) + span) % span - 40;
        grp.position.z = wrapped;
      }
    }

    if (gridGroupRef.current) {
      gridGroupRef.current.position.z = -((travel * 0.45) % 4);
    }

    // Weld HTML DrivingTruckVisual directly to the 3D right-hand lane center!
    // Right lane spans x = -0.35 (center dashed line) to x = +4.15 (outer white shoulder).
    // Placing footprint center at x = +1.78 seats all 4 tires squarely in the middle of the lane.
    if (viaductRef.current && truckOverlayRef?.current) {
      const truckZ = reducedMotion ? -1.4 : -3.4 + scrollP * 4.4;
      const laneX = 1.78;
      const roadY = -0.075;
      const bobY = reducedMotion ? 0 : Math.sin(travel * 0.9) * 0.014;

      viaductRef.current.updateMatrixWorld();

      vCenter.set(laneX, roadY + bobY, truckZ);
      viaductRef.current.localToWorld(vCenter);
      vCenter.project(camera);

      vFront.set(laneX, roadY, truckZ + 3.6);
      vBack.set(laneX, roadY, truckZ - 3.6);
      viaductRef.current.localToWorld(vFront);
      viaductRef.current.localToWorld(vBack);
      vFront.project(camera);
      vBack.project(camera);

      const px = (vCenter.x * 0.5 + 0.5) * size.width;
      const py = (-vCenter.y * 0.5 + 0.5) * size.height;

      const dxPx = (vFront.x - vBack.x) * 0.5 * size.width;
      const dyPx = (-vFront.y + vBack.y) * 0.5 * size.height;
      const projectedLen = Math.hypot(dxPx, dyPx);
      // Scale cleanly to match the 3D lane width (clamped for extreme viewports)
      const truckWidthPx = Math.max(360, Math.min(760, projectedLen * 1.15));

      const el = truckOverlayRef.current;
      el.style.width = `${truckWidthPx.toFixed(1)}px`;
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-52%, -74%)`;
      el.style.opacity = '1';
    }
  });

  return (
    <>
      <ambientLight intensity={1.15} color="#FFFFFF" />
      <directionalLight position={[10, 22, 12]} intensity={1.35} color="#FFFFFF" />
      <directionalLight position={[-12, 8, -8]} intensity={0.45} color="#BAE6FD" />

      <group ref={viaductRef} position={[1.45, -1.05, 0]} rotation={[0, -0.902, 0]}>
        {/* Architectural Blueprint Terrain Grid Below Viaduct */}
        <group ref={gridGroupRef} position={[0, -2.9, 0]}>
          <gridHelper args={[115, 28, '#93C5FD', '#DAE7F7']} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
            <planeGeometry args={[150, 150]} />
            <meshBasicMaterial color="#F5F9FF" />
          </mesh>
        </group>

        {/* Wide 2-Lane Elevated Concrete Viaduct Deck */}
        <mesh position={[0, -0.4, 0]}>
          <boxGeometry args={[10.0, 0.56, 120]} />
          <meshStandardMaterial color="#D8E4F2" roughness={0.68} metalness={0.08} />
        </mesh>

        {/* Realistic Textured Asphalt Surface (2 Generous Full-Width Lanes) */}
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[9.0, 0.05, 120]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.92} metalness={0.05} />
        </mesh>

        {/* Crisp Pure-White Elevated Concrete Parapet Guardrails */}
        <mesh position={[-4.82, 0.1, 0]}>
          <boxGeometry args={[0.34, 0.6, 120]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.42} metalness={0.1} />
        </mesh>
        <mesh position={[4.82, 0.1, 0]}>
          <boxGeometry args={[0.34, 0.6, 120]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.42} metalness={0.1} />
        </mesh>

        {/* Subtle Royal-Blue & Sky-Blue Guardrail Architectural Accent Strips */}
        <mesh position={[-4.62, 0.18, 0]}>
          <boxGeometry args={[0.07, 0.08, 120]} />
          <meshBasicMaterial color="#0057FF" />
        </mesh>
        <mesh position={[4.62, 0.18, 0]}>
          <boxGeometry args={[0.07, 0.08, 120]} />
          <meshBasicMaterial color="#38BDF8" />
        </mesh>

        {/* Solid White Outer Highway Shoulder Lines */}
        <mesh position={[-4.12, -0.068, 0]}>
          <boxGeometry args={[0.12, 0.012, 120]} />
          <meshBasicMaterial color="#E6F0FF" />
        </mesh>
        <mesh position={[4.12, -0.068, 0]}>
          <boxGeometry args={[0.12, 0.012, 120]} />
          <meshBasicMaterial color="#E6F0FF" />
        </mesh>

        {/* Single Clean Center Dashed Lane Divider Between Far Lane (-X) and Right Driving Lane (+X) */}
        <group ref={dashesRef}>
          {dashPositions.map((z, idx) => (
            <mesh key={idx} position={[-0.35, -0.066, z]}>
              <boxGeometry args={[0.16, 0.014, 1.75]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          ))}
        </group>

        {/* Passing Viaduct Bridge Piers Underneath */}
        <group ref={piersRef}>
          {pierPositions.map((z, idx) => (
            <group key={idx} position={[0, -1.8, z]}>
              <mesh position={[-3.3, 0, 0]}>
                <boxGeometry args={[0.62, 2.5, 0.78]} />
                <meshStandardMaterial color="#C8D8EC" roughness={0.68} />
              </mesh>
              <mesh position={[3.3, 0, 0]}>
                <boxGeometry args={[0.62, 2.5, 0.78]} />
                <meshStandardMaterial color="#C8D8EC" roughness={0.68} />
              </mesh>
              <mesh position={[0, 1.0, 0]}>
                <boxGeometry args={[8.8, 0.38, 0.9]} />
                <meshStandardMaterial color="#BBD0EA" roughness={0.68} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Passing Cantilevered Highway Light Masts Along Far Parapet */}
        <group ref={mastsRef}>
          {mastPositions.map((z, idx) => (
            <group key={idx} position={[-4.88, 0, z]}>
              <mesh position={[0, 2.05, 0]}>
                <boxGeometry args={[0.14, 3.9, 0.14]} />
                <meshStandardMaterial color="#002B5B" roughness={0.35} metalness={0.4} />
              </mesh>
              <mesh position={[1.15, 3.95, 0]}>
                <boxGeometry args={[2.4, 0.1, 0.14]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.3} metalness={0.25} />
              </mesh>
              <mesh position={[1.6, 3.87, 0]}>
                <boxGeometry args={[1.15, 0.045, 0.12]} />
                <meshBasicMaterial color={idx % 2 === 0 ? '#38BDF8' : '#0057FF'} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </>
  );
};

interface RoadHighwaySceneProps {
  dpr: [number, number];
  isVisible: boolean;
  roadProgressRef: React.MutableRefObject<number>;
  truckOverlayRef?: React.RefObject<HTMLDivElement>;
  reducedMotion: boolean;
}

export const RoadHighwayScene: React.FC<RoadHighwaySceneProps> = ({
  dpr,
  isVisible,
  roadProgressRef,
  truckOverlayRef,
  reducedMotion,
}) => (
  <Canvas
    dpr={dpr}
    frameloop={isVisible ? 'always' : 'never'}
    camera={{ position: [0, 8.8, 18.0], fov: 28, near: 0.2, far: 150 }}
    gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
    className="pointer-events-none h-full w-full"
  >
    <fog attach="fog" args={['#F5F9FF', 34, 78]} />
    <RoadHighwayInner
      roadProgressRef={roadProgressRef}
      truckOverlayRef={truckOverlayRef}
      reducedMotion={reducedMotion}
    />
  </Canvas>
);
