import React, { Suspense, useEffect, useRef } from 'react';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';

const AirTunnelCanvas = React.lazy(() =>
  import('../three/scenes/AirTunnelCanvas').then((m) => ({ default: m.AirTunnelCanvas }))
);

interface AirApproachVisualProps {
  /** Mutable scroll progress ref (0..1) updated at 60fps without React re-renders */
  approachProgressRef: React.MutableRefObject<number>;
  dpr: [number, number];
  isVisible: boolean;
  webglSupported: boolean;
  reducedMotion: boolean;
  /** Optional mutable pointer offset ref (-1..1) */
  pointerRef?: React.MutableRefObject<{ x: number; y: number }>;
  shiftRight?: boolean;
  showTelemetry?: boolean;
}

/**
 * Zero-re-render 60fps Fly-Toward-Camera Air Freight stage.
 * Runs a lightweight RAF loop only while visible in viewport to update GPU transforms
 * & telemetry text directly on DOM refs—eliminating all React scroll stutter.
 */
export const AirApproachVisual: React.FC<AirApproachVisualProps> = ({
  approachProgressRef,
  dpr,
  isVisible,
  webglSupported,
  reducedMotion,
  pointerRef,
  shiftRight = false,
  showTelemetry = true,
}) => {
  const planeLayerRef = useRef<HTMLDivElement>(null);
  const flareBloomRef = useRef<HTMLDivElement>(null);
  const flareStreakRef = useRef<HTMLDivElement>(null);
  const distRef = useRef<HTMLSpanElement>(null);
  const speedRef = useRef<HTMLSpanElement>(null);
  const altRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!isVisible) return;

    let rafId = 0;
    let smoothP = approachProgressRef.current;
    let smoothPx = 0;
    let smoothPy = 0;

    const tick = () => {
      const targetP = Math.max(0, Math.min(1, approachProgressRef.current));
      const targetPx = pointerRef?.current.x ?? 0;
      const targetPy = pointerRef?.current.y ?? 0;

      // Crisp 0.18 damping eliminates micro-jitter while keeping instant response
      smoothP += (targetP - smoothP) * (reducedMotion ? 1 : 0.22);
      smoothPx += (targetPx - smoothPx) * 0.12;
      smoothPy += (targetPy - smoothPy) * 0.12;

      const p = smoothP;
      const scale = reducedMotion ? 1.08 : 1.06 + p * 0.52;
      const tx = reducedMotion
        ? shiftRight
          ? 4
          : 0
        : (shiftRight ? 5 - p * 7.5 : 2.5 - p * 4.5) - smoothPx * 1.8;
      const ty = reducedMotion ? 0 : -2.5 + p * 6.0 - smoothPy * 1.5;
      const bankDeg = reducedMotion ? 0 : -3.2 + p * 6.0 + smoothPx * 2.0;
      const pitchDeg = reducedMotion ? 0 : 2.5 - p * 3.8 - smoothPy * 1.5;

      if (planeLayerRef.current) {
        planeLayerRef.current.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) scale(${scale.toFixed(4)}) rotateZ(${bankDeg.toFixed(2)}deg) rotateX(${pitchDeg.toFixed(2)}deg)`;
      }
      if (flareBloomRef.current) {
        flareBloomRef.current.style.opacity = String(reducedMotion ? 0.25 : (0.14 + p * 0.42).toFixed(2));
        flareBloomRef.current.style.transform = `translate(-50%, -50%) scale(${(0.7 + p * 0.9).toFixed(2)})`;
      }
      if (flareStreakRef.current) {
        flareStreakRef.current.style.opacity = String(reducedMotion ? 0.2 : (0.15 + p * 0.55).toFixed(2));
      }

      if (showTelemetry) {
        if (distRef.current) distRef.current.textContent = `DIST ${(3.8 - p * 3.4).toFixed(1)} KM`;
        if (speedRef.current) speedRef.current.textContent = `${Math.round(835 + p * 85)} KM/H`;
        if (altRef.current)
          altRef.current.textContent = `ALT ${Math.round(38000 - p * 3800).toLocaleString('en-US')} FT`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible, reducedMotion, shiftRight, showTelemetry, approachProgressRef, pointerRef]);

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#DFF0FF]"
      style={{ perspective: '1100px' }}
    >
      {/* Layer 1: Photorealistic Approaching Freighter Surging Toward Viewer */}
      <div
        ref={planeLayerRef}
        className="absolute -inset-16 will-change-transform"
        style={{
          transformOrigin: shiftRight ? '66% 52%' : '56% 52%',
          transform: 'translate3d(4%, -2%, 0) scale(1.06)',
        }}
      >
        <img
          src="/images/air-approach.jpg?v=2"
          alt="OVAL GLOBAL Cargo Freighter Approaching"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />

        {/* Subtle Wing-Root Landing Light Optical Bloom */}
        <div
          ref={flareBloomRef}
          className="pointer-events-none absolute left-[52.5%] top-[59%] h-24 w-24 rounded-full bg-white blur-xl"
          style={{ opacity: 0.2, transform: 'translate(-50%, -50%) scale(0.8)' }}
        />
        <div
          ref={flareStreakRef}
          className="pointer-events-none absolute left-[52.5%] top-[59%] h-[2px] w-40 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-sky-200 to-transparent"
          style={{ opacity: 0.2 }}
        />
      </div>

      {/* Layer 2: Real-Time Three.js Forward-Rushing Cloud & Slipstream Tunnel */}
      {webglSupported && (
        <div className="pointer-events-none absolute inset-0 z-[2]">
          <CanvasErrorBoundary scene="air">
            <Suspense fallback={null}>
              <AirTunnelCanvas
                dpr={dpr}
                isVisible={isVisible}
                approachProgressRef={approachProgressRef}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          </CanvasErrorBoundary>
        </div>
      )}

      {/* Subtle Atmospheric Depth Edge Vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-[3] bg-[radial-gradient(circle_at_60%_50%,transparent_48%,rgba(234,242,255,0.45)_100%)]"
        aria-hidden="true"
      />

      {/* Layer 3: Precision Aviation Approach Telemetry Pill */}
      {showTelemetry && (
        <div className="pointer-events-none absolute right-5 top-5 z-[4] flex items-center gap-3 border border-oval-navy/12 bg-white/85 px-3.5 py-2 font-mono text-[10px] font-semibold tracking-wider text-oval-navy backdrop-blur-md">
          <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-oval-royal" />
          <span ref={distRef}>DIST 3.8 KM</span>
          <span className="text-oval-navy/25">|</span>
          <span ref={speedRef} className="text-oval-royal">
            835 KM/H
          </span>
          <span className="hidden text-oval-navy/25 sm:inline">|</span>
          <span ref={altRef} className="hidden sm:inline">
            ALT 38,000 FT
          </span>
        </div>
      )}
    </div>
  );
};
