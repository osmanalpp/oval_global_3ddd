import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { IllustrativeHub } from '../../i18n/translations';

export interface GlobalNetworkGlobeProps {
  hubs: IllustrativeHub[];
  selectedHubId: string;
  onSelectHub?: (hubId: string) => void;
  corridorFilter?: 'all' | 'air' | 'ocean';
  reducedMotion?: boolean;
  interactive?: boolean;
  radius?: number;
  showLabels?: boolean;
}

const AFRICA_HUB_IDS = new Set([
  'north-africa',
  'west-africa',
  'east-africa',
  'southern-africa',
]);

const ROUTE_PAIRS: {
  from: string;
  to: string;
  mode: 'air' | 'ocean';
  priorityAfrica?: boolean;
}[] = [
  // Global Worldwide Corridors from Turkey (Cool Electric Blue & Sky Blue)
  { from: 'turkey-med', to: 'europe', mode: 'air' },
  { from: 'turkey-med', to: 'americas', mode: 'air' },
  { from: 'turkey-med', to: 'middle-east', mode: 'ocean' },
  { from: 'turkey-med', to: 'asia-pacific', mode: 'ocean' },
  { from: 'europe', to: 'americas', mode: 'ocean' },
  { from: 'middle-east', to: 'asia-pacific', mode: 'air' },

  // Priority Africa Transfer Corridors (Distinct Luminous Amber-Gold!)
  { from: 'turkey-med', to: 'north-africa', mode: 'ocean', priorityAfrica: true },
  { from: 'turkey-med', to: 'west-africa', mode: 'air', priorityAfrica: true },
  { from: 'turkey-med', to: 'east-africa', mode: 'air', priorityAfrica: true },
  { from: 'turkey-med', to: 'southern-africa', mode: 'ocean', priorityAfrica: true },
  { from: 'north-africa', to: 'west-africa', mode: 'ocean', priorityAfrica: true },
  { from: 'east-africa', to: 'southern-africa', mode: 'ocean', priorityAfrica: true },
];

function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

const cachedLandGeoMap = new Map<string, THREE.BufferGeometry>();

/**
 * Generates (and caches) a crisp global dotted landmass BufferGeometry on a Fibonacci sphere.
 * All continents shine clearly in cool sky/ice tones, while Africa carries a subtle warm
 * amber-gold tint and Turkey shines bright white as the central origin hub.
 */
function buildDottedLandGeometry(radius: number, sampleCount = 10500): THREE.BufferGeometry {
  const cacheKey = `global-v2-${radius.toFixed(2)}-${sampleCount}`;
  const existing = cachedLandGeoMap.get(cacheKey);
  if (existing) return existing;

  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#FFFFFF';

    const drawPoly = (coords: [number, number][]) => {
      ctx.beginPath();
      coords.forEach(([lon, lat], i) => {
        const x = ((lon + 180) / 360) * width;
        const y = ((90 - lat) / 180) * height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
    };

    // North America
    drawPoly([
      [-168, 66], [-152, 71], [-132, 69], [-110, 68], [-94, 62], [-80, 62],
      [-64, 59], [-55, 50], [-66, 44], [-75, 36], [-81, 25], [-88, 22],
      [-97, 26], [-96, 19], [-86, 14], [-80, 8], [-86, 10], [-95, 16],
      [-106, 20], [-112, 30], [-120, 35], [-125, 48], [-136, 58], [-152, 60], [-164, 55],
    ]);
    // Greenland
    drawPoly([[-52, 60], [-42, 61], [-22, 72], [-18, 81], [-44, 83], [-60, 76], [-56, 68]]);
    // South America
    drawPoly([
      [-80, 9], [-72, 12], [-60, 8], [-50, 1], [-35, -6], [-38, -16],
      [-43, -23], [-53, -34], [-65, -42], [-68, -54], [-74, -52],
      [-73, -38], [-71, -20], [-81, -5],
    ]);
    // Europe
    drawPoly([
      [-10, 36], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [10, 58],
      [6, 61], [15, 69], [28, 71], [40, 67], [46, 60], [42, 50], [36, 46],
      [29, 41], [24, 37], [18, 40], [13, 45], [8, 44], [2, 42], [-5, 36],
    ]);
    // UK
    drawPoly([[-6, 50], [1, 51], [1, 55], [-4, 58], [-7, 55]]);
    // Africa
    drawPoly([
      [-17, 15], [-10, 31], [-5, 36], [10, 37], [15, 32], [25, 32], [33, 31],
      [40, 18], [51, 12], [47, 4], [40, -6], [38, -16], [33, -26], [20, -35],
      [15, -28], [12, -14], [9, 3], [2, 6], [-8, 5], [-16, 11],
    ]);
    // Madagascar
    drawPoly([[44, -25], [47, -25], [50, -14], [48, -12], [44, -18]]);
    // Asia & Middle East
    drawPoly([
      [27, 41], [36, 37], [35, 31], [44, 13], [56, 22], [59, 25], [68, 24],
      [73, 18], [78, 8], [86, 21], [92, 22], [98, 16], [101, 2], [105, 10],
      [109, 21], [121, 24], [122, 32], [120, 39], [128, 36], [132, 43],
      [142, 52], [160, 60], [176, 66], [160, 70], [130, 73], [100, 75],
      [70, 72], [50, 67], [42, 52], [38, 45],
    ]);
    // Japan
    drawPoly([[130, 31], [136, 34], [141, 38], [145, 44], [141, 44], [137, 37], [131, 34]]);
    // Maritime SE Asia
    drawPoly([[96, 5], [104, -5], [116, -8], [119, -5], [106, -2], [99, 3]]);
    drawPoly([[109, 1], [118, 5], [117, -3], [110, -3]]);
    // Australia
    drawPoly([
      [114, -22], [122, -17], [131, -12], [136, -15], [143, -11], [150, -21],
      [153, -29], [149, -37], [139, -36], [130, -32], [115, -34], [113, -26],
    ]);
    // New Zealand
    drawPoly([[167, -46], [174, -41], [178, -36], [174, -35], [171, -42]]);
  }

  const imgData = ctx ? ctx.getImageData(0, 0, width, height).data : null;
  const positions: number[] = [];
  const colors: number[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  const cOriginWhite = new THREE.Color('#FFFFFF');
  const cAfricaGold = new THREE.Color('#FCD34D');
  const cAfricaWarm = new THREE.Color('#F59E0B');
  const cWorldSky = new THREE.Color('#93C5FD');
  const cWorldIce = new THREE.Color('#E0F2FE');
  const tempColor = new THREE.Color();

  for (let i = 0; i < sampleCount; i++) {
    const yNorm = 1 - (i / (sampleCount - 1)) * 2;
    const rAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
    const theta = goldenAngle * i;

    const nx = Math.cos(theta) * rAtY;
    const nz = Math.sin(theta) * rAtY;
    const ny = yNorm;

    const lat = Math.asin(ny) * (180 / Math.PI);
    const lon = Math.atan2(nz, -nx) * (180 / Math.PI) - 180;
    const wrappedLon = ((lon + 540) % 360) - 180;

    const px = Math.min(width - 1, Math.max(0, Math.floor(((wrappedLon + 180) / 360) * width)));
    const py = Math.min(height - 1, Math.max(0, Math.floor(((90 - lat) / 180) * height)));

    const isLand = imgData ? imgData[(py * width + px) * 4] > 120 : true;
    if (!isLand) continue;

    positions.push(nx * (radius + 0.015), ny * (radius + 0.015), nz * (radius + 0.015));

    const isTurkey =
      lat >= 35.8 && lat <= 42.3 && wrappedLon >= 26.0 && wrappedLon <= 45.0;
    const isAfrica =
      lat >= -36 &&
      lat <= 37.5 &&
      wrappedLon >= -18 &&
      wrappedLon <= 52 &&
      !(lat > 31 && wrappedLon > 35);

    if (isTurkey) {
      tempColor.copy(cOriginWhite);
    } else if (isAfrica) {
      const shimmer = (Math.sin(nx * 5.2 + ny * 4.1) + 1) * 0.5;
      tempColor.copy(shimmer > 0.45 ? cAfricaGold : cAfricaWarm);
    } else {
      const mixVal = (Math.sin(nx * 3.8 + ny * 2.9) + 1) * 0.5;
      tempColor.copy(mixVal > 0.45 ? cWorldIce : cWorldSky);
    }

    colors.push(tempColor.r, tempColor.g, tempColor.b);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  cachedLandGeoMap.set(cacheKey, geo);
  return geo;
}

export const GlobalNetworkGlobe: React.FC<GlobalNetworkGlobeProps> = ({
  hubs,
  selectedHubId,
  onSelectHub,
  corridorFilter = 'all',
  reducedMotion = false,
  interactive = true,
  radius = 2.25,
  showLabels = true,
}) => {
  const globeGroupRef = useRef<THREE.Group>(null);
  const particleRefs = useRef<(THREE.Mesh | null)[]>([]);
  const trailRefs = useRef<(THREE.Mesh | null)[]>([]);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);

  const landPointsGeo = useMemo(() => buildDottedLandGeometry(radius, 10500), [radius]);

  const starGeo = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i < 240; i++) {
      const r = radius * (1.7 + (i % 7) * 0.25);
      const a = i * 2.39996;
      const b = Math.acos(1 - (2 * (i + 0.5)) / 240);
      pts.push(r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [radius]);

  const hubMap = useMemo(() => {
    const map = new Map<string, { hub: IllustrativeHub; position: THREE.Vector3 }>();
    hubs.forEach((hub) => {
      map.set(hub.id, {
        hub,
        position: latLonToVector3(hub.lat, hub.lon, radius + 0.03),
      });
    });
    return map;
  }, [hubs, radius]);

  const routes = useMemo(() => {
    return ROUTE_PAIRS.filter((r) => corridorFilter === 'all' || r.mode === corridorFilter)
      .map((pair, idx) => {
        const start = hubMap.get(pair.from)?.position;
        const end = hubMap.get(pair.to)?.position;
        if (!start || !end) return null;

        const distance = start.distanceTo(end);
        const mid = start
          .clone()
          .add(end)
          .multiplyScalar(0.5)
          .normalize()
          .multiplyScalar(radius + Math.min(1.25, 0.32 + distance * 0.26));

        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        const tubeGeo = new THREE.TubeGeometry(
          curve,
          56,
          pair.priorityAfrica ? 0.013 : pair.mode === 'air' ? 0.009 : 0.0105,
          8,
          false
        );
        return {
          id: `${pair.from}-${pair.to}`,
          mode: pair.mode,
          priorityAfrica: Boolean(pair.priorityAfrica),
          curve,
          tubeGeo,
          phaseOffset: (idx * 0.17) % 1,
          speed: pair.mode === 'air' ? 0.24 : 0.14,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);
  }, [hubMap, corridorFilter, radius]);

  const atmosphereMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        innerColor: { value: new THREE.Color('#0057FF') },
        outerColor: { value: new THREE.Color('#38BDF8') },
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 innerColor;
        uniform vec3 outerColor;
        varying vec3 vNormal;
        void main() {
          float rim = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          vec3 col = mix(innerColor, outerColor, clamp(rim * 1.4, 0.0, 1.0));
          gl_FragColor = vec4(col, rim * 0.95);
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
  }, []);

  const coreRimMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        baseColor: { value: new THREE.Color('#020B1C') },
        rimColor: { value: new THREE.Color('#0057FF') },
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 baseColor;
        uniform vec3 rimColor;
        varying vec3 vNormal;
        void main() {
          float fresnel = pow(1.0 - max(0.0, dot(vNormal, vec3(0.0, 0.0, 1.0))), 3.4);
          vec3 col = mix(baseColor, rimColor, fresnel * 0.72);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (!reducedMotion && globeGroupRef.current) {
      // Smooth continuous 360° global rotation showcasing Europe, Asia, Americas, Middle East & Africa
      globeGroupRef.current.rotation.y += Math.min(delta, 0.05) * 0.14;
    }

    routes.forEach((route, idx) => {
      const lead = particleRefs.current[idx];
      const trail = trailRefs.current[idx];
      const progress = reducedMotion ? 0.5 : (t * route.speed + route.phaseOffset) % 1;
      if (lead) {
        lead.position.copy(route.curve.getPointAt(progress));
      }
      if (trail) {
        const trailP = (progress - 0.035 + 1) % 1;
        trail.position.copy(route.curve.getPointAt(trailP));
      }
    });

    if (!reducedMotion) {
      ringRefs.current.forEach((ring, idx) => {
        if (!ring) return;
        const pulse = 1 + Math.sin(t * 2.8 + idx) * 0.28;
        ring.scale.set(pulse, pulse, 1);
      });
    }
  });

  return (
    <>
      {interactive && (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          rotateSpeed={0.5}
          dampingFactor={0.06}
          enableDamping
        />
      )}

      <points geometry={starGeo}>
        <pointsMaterial
          color="#38BDF8"
          size={0.02}
          transparent
          opacity={0.35}
          sizeAttenuation
        />
      </points>

      <group ref={globeGroupRef} rotation={[0.16, -2.02, 0.02]}>
        {/* Obsidian-Navy Fresnel Core Sphere */}
        <mesh material={coreRimMat}>
          <sphereGeometry args={[radius, 64, 64]} />
        </mesh>

        {/* Global High-Resolution Continent Point Cloud */}
        <points geometry={landPointsGeo}>
          <pointsMaterial
            vertexColors
            size={0.028}
            sizeAttenuation
            transparent
            opacity={0.94}
            depthWrite={false}
          />
        </points>

        {/* Atmospheric Fresnel Halo */}
        <mesh material={atmosphereMat}>
          <sphereGeometry args={[radius * 1.15, 56, 56]} />
        </mesh>

        {/* Global Blue Arcs + Distinct Amber-Gold Priority Africa Transfer Arcs */}
        {routes.map((route, idx) => {
          const arcColor = route.priorityAfrica
            ? route.mode === 'air'
              ? '#FBBF24'
              : '#F59E0B'
            : route.mode === 'air'
              ? '#38BDF8'
              : '#0057FF';
          const trailColor = route.priorityAfrica ? '#FDE68A' : '#38BDF8';

          return (
            <group key={route.id}>
              <mesh geometry={route.tubeGeo}>
                <meshBasicMaterial
                  color={arcColor}
                  transparent
                  opacity={route.priorityAfrica ? 0.92 : 0.72}
                />
              </mesh>
              <mesh
                ref={(el) => {
                  particleRefs.current[idx] = el;
                }}
              >
                <sphereGeometry args={[route.priorityAfrica ? 0.048 : 0.038, 12, 12]} />
                <meshBasicMaterial color={route.priorityAfrica ? '#FEF08A' : '#FFFFFF'} />
              </mesh>
              <mesh
                ref={(el) => {
                  trailRefs.current[idx] = el;
                }}
              >
                <sphereGeometry args={[0.024, 10, 10]} />
                <meshBasicMaterial color={trailColor} transparent opacity={0.75} />
              </mesh>
            </group>
          );
        })}

        {/* Interactive Hub Pins (White Origin Turkey, Amber-Gold Africa Hubs, Sky-Blue Global Hubs) */}
        {Array.from(hubMap.values()).map(({ hub, position }, idx) => {
          const isSelected = hub.id === selectedHubId;
          const isOrigin = hub.id === 'turkey-med';
          const isAfrica = AFRICA_HUB_IDS.has(hub.id);
          const normal = position.clone().normalize();
          const quat = new THREE.Quaternion().setFromUnitVectors(
            new THREE.Vector3(0, 0, 1),
            normal
          );

          const pinColor = isOrigin || isSelected ? '#FFFFFF' : isAfrica ? '#FBBF24' : '#38BDF8';
          const ringColor = isOrigin
            ? '#0057FF'
            : isSelected
              ? '#FFFFFF'
              : isAfrica
                ? '#F59E0B'
                : '#38BDF8';

          return (
            <group
              key={hub.id}
              position={position}
              quaternion={quat}
              onClick={(e) => {
                e.stopPropagation();
                onSelectHub?.(hub.id);
              }}
              onPointerOver={() => {
                if (interactive) document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                if (interactive) document.body.style.cursor = 'auto';
              }}
            >
              <mesh>
                <sphereGeometry args={[isOrigin ? 0.082 : isSelected ? 0.068 : 0.048, 16, 16]} />
                <meshBasicMaterial color={pinColor} />
              </mesh>
              <mesh
                ref={(el) => {
                  ringRefs.current[idx] = el;
                }}
              >
                <ringGeometry args={[isOrigin ? 0.1 : 0.085, isOrigin ? 0.145 : 0.125, 24]} />
                <meshBasicMaterial
                  color={ringColor}
                  side={THREE.DoubleSide}
                  transparent
                  opacity={isOrigin || isSelected || isAfrica ? 0.95 : 0.6}
                />
              </mesh>
              {interactive && (
                <mesh visible={false}>
                  <sphereGeometry args={[0.24, 8, 8]} />
                  <meshBasicMaterial />
                </mesh>
              )}

              {showLabels && isSelected && (
                <Html
                  distanceFactor={9}
                  position={[0, 0.18, 0.14]}
                  style={{ pointerEvents: 'none' }}
                >
                  <div className="whitespace-nowrap border border-oval-sky/60 bg-[#020A18]/90 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-white uppercase shadow-lg backdrop-blur-md">
                    <span
                      className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${
                        isAfrica ? 'bg-amber-400' : 'bg-oval-sky'
                      }`}
                    />
                    {hub.name}
                  </div>
                </Html>
              )}
            </group>
          );
        })}
      </group>
    </>
  );
};
