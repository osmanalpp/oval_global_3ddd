import React, { useEffect, useRef } from 'react';

interface DrivingTruckVisualProps {
  /** Mutable scroll progress ref (0..1) used to boost wheel RPM smoothly during scroll */
  roadProgressRef: React.MutableRefObject<number>;
  isVisible: boolean;
  reducedMotion: boolean;
}

interface WheelSpec {
  id: string;
  leftPct: number;
  topPct: number;
  sizePct: number; // height % relative to truck wrapper
  scaleX: number; // isometric horizontal foreshortening
  tiltDeg: number;
}

// Exact measured pixel-center coordinates on oval-truck-cutout.png (858x559)
const WHEELS: WheelSpec[] = [
  { id: 'front-steer', leftPct: 28.0, topPct: 86.7, sizePct: 12.0, scaleX: 0.56, tiltDeg: 10 },
  { id: 'drive-axle', leftPct: 51.7, topPct: 75.4, sizePct: 10.6, scaleX: 0.55, tiltDeg: 10 },
  { id: 'rear-1', leftPct: 78.7, topPct: 61.3, sizePct: 10.0, scaleX: 0.54, tiltDeg: 10 },
  { id: 'rear-2', leftPct: 85.1, topPct: 57.7, sizePct: 9.8, scaleX: 0.54, tiltDeg: 10 },
];

/**
 * Photorealistic branded OVAL GLOBAL semi-truck with 4 live 60fps perspective-matched
 * spinning wheel rims/lug-bolts, grounded under-chassis ambient occlusion shadow,
 * and subtle LED daytime headlight glow onto the asphalt.
 */
export const DrivingTruckVisual: React.FC<DrivingTruckVisualProps> = ({
  roadProgressRef,
  isVisible,
  reducedMotion,
}) => {
  const wheelSpinnerRefs = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    if (!isVisible || reducedMotion) return;

    let rafId = 0;
    let angle = 0;
    let lastTime = performance.now();
    let lastScrollP = roadProgressRef.current || 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const currentP = roadProgressRef.current || 0;
      const scrollDelta = currentP - lastScrollP;
      lastScrollP = currentP;

      // Truck drives forward (down-left) -> wheels spin counter-clockwise (negative degrees)
      // Base highway cruise speed (~420 deg/s) + responsive scroll-coupled RPM boost
      angle -= dt * 420 + scrollDelta * 3600;

      const rot = `rotate(${angle.toFixed(1)} 50 50)`;
      for (let i = 0; i < wheelSpinnerRefs.current.length; i++) {
        const g = wheelSpinnerRefs.current[i];
        if (g) g.setAttribute('transform', rot);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible, reducedMotion, roadProgressRef]);

  return (
    <div className="relative w-full select-none">
      {/* Soft Cool-White LED Headlight Cones Cast Forward Onto Dark Asphalt */}
      <div
        className="pointer-events-none absolute -left-[22%] bottom-[2%] z-0 h-[14%] w-[34%] -rotate-[19deg] rounded-full bg-gradient-to-l from-[#E0F2FE]/55 via-[#BAE6FD]/22 to-transparent blur-md"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-[28%] bottom-[9%] z-0 h-[11%] w-[32%] -rotate-[19deg] rounded-full bg-gradient-to-l from-[#E0F2FE]/40 via-[#BAE6FD]/15 to-transparent blur-md"
        aria-hidden="true"
      />

      {/* Directional Soft Cast Shadow on Asphalt (Aligned at -19.1°) */}
      <div
        className="pointer-events-none absolute bottom-[11%] left-[12%] right-[1%] z-0 h-[18%] -rotate-[19.1deg] rounded-full bg-[#061124]/45 blur-xl"
        aria-hidden="true"
      />

      {/* Tight Grounded Under-Chassis & Tire Contact Ambient Occlusion Shadow */}
      <div
        className="pointer-events-none absolute bottom-[14%] left-[17%] right-[4%] z-0 h-[10%] -rotate-[19.1deg] rounded-full bg-[#020712]/80 blur-[7px]"
        aria-hidden="true"
      />

      {/* Subtle Royal-Blue Active Corridor Wake Accent Behind Rear Wheels */}
      <div
        className="pointer-events-none absolute bottom-[37%] -right-[13%] z-0 h-[3px] w-[30%] -rotate-[19.1deg] rounded-full bg-gradient-to-l from-transparent via-oval-sky/75 to-oval-royal/90 blur-[1px]"
        aria-hidden="true"
      />

      {/* Photorealistic Branded OVAL GLOBAL Semi-Truck Cutout */}
      <img
        src="/images/oval-truck-cutout.png?v=2"
        alt="OVAL GLOBAL LOJİSTİK 3D TIR"
        className="relative z-10 block h-auto w-full"
      />

      {/* 4 Real-Time Perspective-Matched Spinning Metallic Wheel Hubs & Motion-Blur Tire Rings */}
      {WHEELS.map((wheel, idx) => (
        <div
          key={wheel.id}
          aria-hidden="true"
          className="pointer-events-none absolute z-20"
          style={{
            left: `${wheel.leftPct}%`,
            top: `${wheel.topPct}%`,
            height: `${wheel.sizePct}%`,
            aspectRatio: '1 / 1',
            transform: `translate(-50%, -50%) rotate(${wheel.tiltDeg}deg) scaleX(${wheel.scaleX})`,
          }}
        >
          <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
            <defs>
              <radialGradient id={`rim-grad-${idx}`} cx="42%" cy="38%" r="60%">
                <stop offset="0%" stopColor="#26477C" />
                <stop offset="68%" stopColor="#12274A" />
                <stop offset="100%" stopColor="#081429" />
              </radialGradient>
            </defs>

            {/* Tire sidewall subtle motion ring */}
            <circle
              cx="50"
              cy="50"
              r="47"
              fill="none"
              stroke="#1E293B"
              strokeWidth="4"
              strokeDasharray="16 12"
              opacity="0.32"
            />

            {/* Deep navy metallic rim bowl */}
            <circle cx="50" cy="50" r="41" fill={`url(#rim-grad-${idx})`} stroke="#334E7A" strokeWidth="2.5" />

            {/* Rotating lug bolts, alloy ventilation slots & metallic highlight spokes */}
            <g
              ref={(el) => {
                wheelSpinnerRefs.current[idx] = el;
              }}
            >
              {/* Metallic rim ventilation holes */}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <g key={deg} transform={`rotate(${deg} 50 50)`}>
                  <ellipse cx="50" cy="20" rx="5.2" ry="3.2" fill="#071122" opacity="0.88" />
                  <circle cx="50" cy="32" r="2.6" fill="#CBD5E1" opacity="0.82" />
                </g>
              ))}

              {/* Subtle spinning metallic specular arc */}
              <path
                d="M 22 36 A 32 32 0 0 1 68 22"
                fill="none"
                stroke="#93C5FD"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.45"
              />
              <path
                d="M 78 64 A 32 32 0 0 1 32 78"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.32"
              />

              {/* Center axle hub cap with directional bolt marker */}
              <circle cx="50" cy="50" r="14" fill="#0C1E3C" stroke="#4F70A3" strokeWidth="2.2" />
              <circle cx="50" cy="50" r="6" fill="#1E3A6E" />
              <line x1="50" y1="39" x2="50" y2="45" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          </svg>
        </div>
      ))}
    </div>
  );
};
