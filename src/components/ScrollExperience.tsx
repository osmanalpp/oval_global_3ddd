import React, { Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../i18n/LanguageContext';
import { useWebGLSupport } from '../hooks/useWebGLSupport';
import { useDeviceTier } from '../hooks/useDeviceTier';
import { useInViewRender } from '../hooks/useInViewRender';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { AirApproachVisual } from './AirApproachVisual';
import { DrivingTruckVisual } from './DrivingTruckVisual';

gsap.registerPlugin(ScrollTrigger);

const OceanWakeScene = React.lazy(() =>
  import('../three/scenes/OceanWakeScene').then((m) => ({ default: m.OceanWakeScene }))
);
const RoadHighwayScene = React.lazy(() =>
  import('../three/scenes/RoadHighwayScene').then((m) => ({ default: m.RoadHighwayScene }))
);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Zero-Re-Render 60fps 5-Act Physical Logistics Journey:
 * 01 — AIR FREIGHT: Approaching freighter flying toward camera + 3D cloud tunnel
 * 02 — OCEAN FREIGHT: Seamless aerial top-down container vessel + WebGL ocean glints
 * 03 — ROAD FREIGHT: Scroll-driven 3D highway semi-truck corridor + WebGL slipstream layer
 * 04 — CONTAINER OPERATIONS: Studio ISO 40FT High Cube container showcase
 * 05 — WAREHOUSING CUTAWAY: Seamless exterior -> interior architectural cutaway peel
 */
export const ScrollExperience: React.FC = () => {
  const { t, language } = useLanguage();
  const webglSupported = useWebGLSupport();
  const { tier, dpr } = useDeviceTier();
  const reducedMotion = usePrefersReducedMotion();

  const wrapperRef = useRef<HTMLElement>(null);
  const { isVisible, hasMounted } = useInViewRender(wrapperRef, '450px 0px');

  const [actIndex, setActIndex] = useState(0);

  // Zero-re-render mutable refs for silky 60fps scroll choreography
  const airApproachRef = useRef(0);
  const roadApproachRef = useRef(0);
  const act2CurtainRef = useRef<HTMLDivElement>(null);
  const act2ShipRef = useRef<HTMLDivElement>(null);
  const act3CurtainRef = useRef<HTMLDivElement>(null);
  const act3RoadRef = useRef<HTMLDivElement>(null);
  const act3RouteFillRef = useRef<HTMLDivElement>(null);
  const act3RouteKmRef = useRef<HTMLSpanElement>(null);
  const act4CurtainRef = useRef<HTMLDivElement>(null);
  const act4ContainerRef = useRef<HTMLDivElement>(null);
  const act5CurtainRef = useRef<HTMLDivElement>(null);
  const act5ScaleRef = useRef<HTMLDivElement>(null);
  const act5CutawayLayerRef = useRef<HTMLDivElement>(null);
  const act5LaserRef = useRef<HTMLDivElement>(null);
  const act5PctRef = useRef<HTMLSpanElement>(null);
  const telemetryRef = useRef<HTMLSpanElement>(null);
  const progressBarRefs = useRef<(HTMLDivElement | null)[]>([]);

  const roadService = t.services.items.find((s) => s.id === 'road');
  const containerService = t.services.items.find((s) => s.id === 'container');

  const acts = [
    {
      index: '01',
      shortLabel:
        language === 'tr' ? 'HAVA KARGO' : language === 'fr' ? 'FRET AÉRIEN' : 'AIR FREIGHT',
      phase: t.journey.chapters[0].phase,
      title: t.journey.chapters[0].title,
      description: t.journey.chapters[0].description,
      telemetry: 'DIST 3.8 KM · 835 KM/H · AFRICA AIR CORRIDOR',
      speedLabel: '890 KM/H',
      dark: false,
    },
    {
      index: '02',
      shortLabel:
        language === 'tr' ? 'DENİZYOLU' : language === 'fr' ? 'MARITIME' : 'OCEAN FREIGHT',
      phase: t.journey.chapters[3].phase,
      title: t.journey.chapters[3].title,
      description: t.journey.chapters[3].description,
      telemetry: '22 KTS · AFRICA FCL / LCL MARITIME LANE',
      speedLabel: '22 KTS',
      dark: true,
    },
    {
      index: '03',
      shortLabel:
        language === 'tr' ? 'KARAYOLU' : language === 'fr' ? 'ROUTIER' : 'ROAD FREIGHT',
      phase:
        language === 'tr'
          ? 'TÜRKİYE · İNTERMODAL KARAYOLU'
          : language === 'fr'
            ? 'CORRIDOR ROUTIER FTL / LTL'
            : 'TURKEY · OVERLAND CORRIDOR',
      title: roadService?.headline ?? 'Direct Overland Precision.',
      description:
        roadService?.description ??
        'Full Truckload (FTL), Less-Than-Truckload (LTL), and port-to-door inland trucking.',
      telemetry: '85 KM/H · 13.6M FTL / LTL · OVERLAND CORRIDOR',
      speedLabel: 'FTL / LTL',
      dark: false,
    },
    {
      index: '04',
      shortLabel:
        language === 'tr' ? 'KONTEYNER' : language === 'fr' ? 'CONTENEURS' : 'CONTAINERS',
      phase:
        language === 'tr'
          ? 'TÜRKİYE → AFRİKA KONTEYNER'
          : language === 'fr'
            ? 'ÉQUIPEMENTS CONTENEURS ISO'
            : 'TURKEY → AFRICA CONTAINERS',
      title: containerService?.headline ?? 'ISO Container Logistics',
      description: containerService?.description ?? t.journey.chapters[2].description,
      telemetry: "ISO 20' DC · 40' DC · 40' HC · REEFER",
      speedLabel: "40' HC",
      dark: true,
    },
    {
      index: '05',
      shortLabel:
        language === 'tr' ? 'DEPOLAMA' : language === 'fr' ? 'ENTREPOSAGE' : 'WAREHOUSING',
      phase: t.journey.chapters[4].phase,
      title: t.journey.chapters[4].title,
      description: t.journey.chapters[4].description,
      telemetry: 'ARCHITECTURAL CUTAWAY · EXPORT CONSOLIDATION',
      speedLabel: 'ZONE A–D',
      dark: false,
    },
  ];

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || tier === 'mobile') return;

    let lastAct = 0;

    const applyProgress = (p: number) => {
      const act1Local = clamp01(p / 0.19);
      const act2Reveal = clamp01((p - 0.16) / 0.05);
      const act2Local = clamp01((p - 0.20) / 0.20);
      const act3Reveal = clamp01((p - 0.36) / 0.05);
      const act3Local = clamp01((p - 0.40) / 0.20);
      const act4Reveal = clamp01((p - 0.56) / 0.05);
      const act4Local = clamp01((p - 0.60) / 0.20);
      const act5Reveal = clamp01((p - 0.76) / 0.05);
      const act5Cutaway = clamp01((p - 0.81) / 0.16);

      airApproachRef.current = act1Local;
      roadApproachRef.current = act3Local;

      // Act 02: Ocean Curtain & Ship Glide
      if (act2CurtainRef.current) {
        act2CurtainRef.current.style.clipPath = `inset(${((1 - act2Reveal) * 100).toFixed(2)}% 0% 0% 0%)`;
      }
      if (act2ShipRef.current && !reducedMotion) {
        const yPct = (0.5 - act2Local) * 24;
        const sc = 0.98 + act2Local * 0.08;
        act2ShipRef.current.style.transform = `translate3d(12%, ${yPct.toFixed(2)}%, 0) scale(${sc.toFixed(3)})`;
      }

      // Act 03: Branded OVAL Truck Driving Dead-Parallel Centered Inside Right Lane
      if (act3CurtainRef.current) {
        act3CurtainRef.current.style.clipPath = `inset(${((1 - act3Reveal) * 100).toFixed(2)}% 0% 0% 0%)`;
      }
      if (act3RoadRef.current && !reducedMotion) {
        // Exact 19.1° lane-locked travel vector keeping cab clear of left copy at all scroll positions
        const tx = 11 - act3Local * 13.5;
        const ty = -5.8 + act3Local * 7.18;
        const sc = 0.86 + act3Local * 0.1;
        const suspensionBob = Math.sin(act3Local * Math.PI * 8) * 0.14;
        act3RoadRef.current.style.transform = `translate3d(${tx.toFixed(2)}%, ${(ty + suspensionBob).toFixed(2)}%, 0) scale(${sc.toFixed(3)})`;
      }
      if (act3RouteFillRef.current) {
        act3RouteFillRef.current.style.width = `${(act3Local * 100).toFixed(1)}%`;
      }
      if (act3RouteKmRef.current) {
        const km = Math.round(act3Local * 460);
        act3RouteKmRef.current.textContent = `${km} KM`;
      }

      // Act 04: ISO Container Studio Zoom & Glide
      if (act4CurtainRef.current) {
        act4CurtainRef.current.style.clipPath = `inset(${((1 - act4Reveal) * 100).toFixed(2)}% 0% 0% 0%)`;
      }
      if (act4ContainerRef.current && !reducedMotion) {
        const sc = 1.0 + act4Local * 0.1;
        const tx = 6 - act4Local * 5;
        act4ContainerRef.current.style.transform = `translate3d(${tx.toFixed(2)}%, 0%, 0) scale(${sc.toFixed(3)})`;
      }

      // Act 05: Warehouse Cutaway Peel
      if (act5CurtainRef.current) {
        act5CurtainRef.current.style.clipPath = `inset(${((1 - act5Reveal) * 100).toFixed(2)}% 0% 0% 0%)`;
      }
      if (act5ScaleRef.current) {
        act5ScaleRef.current.style.transform = `scale(${(0.98 + act5Cutaway * 0.06).toFixed(3)})`;
      }
      if (act5CutawayLayerRef.current) {
        act5CutawayLayerRef.current.style.clipPath = `inset(0% ${((1 - act5Cutaway) * 100).toFixed(2)}% 0% 0%)`;
      }
      if (act5LaserRef.current) {
        const showLaser = act5Cutaway > 0.03 && act5Cutaway < 0.97;
        act5LaserRef.current.style.opacity = showLaser ? '1' : '0';
        act5LaserRef.current.style.left = `${(act5Cutaway * 100).toFixed(2)}%`;
      }
      if (act5PctRef.current) {
        act5PctRef.current.textContent = `${Math.round(act5Cutaway * 100)}%`;
      }

      for (let i = 0; i < 5; i++) {
        const bar = progressBarRefs.current[i];
        if (bar) {
          const fill = clamp01((p - i * 0.2) / 0.2) * 100;
          bar.style.width = `${fill.toFixed(1)}%`;
        }
      }

      const nextAct =
        p < 0.195 ? 0 : p < 0.395 ? 1 : p < 0.595 ? 2 : p < 0.795 ? 3 : 4;

      if (telemetryRef.current) {
        if (nextAct === 0) {
          const dist = (3.8 - act1Local * 3.4).toFixed(1);
          const spd = Math.round(835 + act1Local * 85);
          telemetryRef.current.textContent = `DIST ${dist} KM · ${spd} KM/H · AFRICA AIR CORRIDOR`;
        } else if (nextAct === 2) {
          const spd = Math.round(78 + act3Local * 14);
          telemetryRef.current.textContent = `${spd} KM/H · 13.6M FTL / LTL · OVERLAND CORRIDOR`;
        }
      }

      if (nextAct !== lastAct) {
        lastAct = nextAct;
        setActIndex(nextAct);
      }
    };

    applyProgress(0);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => applyProgress(self.progress),
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, [tier, reducedMotion]);

  const activeAct = acts[actIndex] ?? acts[0];

  const jumpToAct = (idx: number) => {
    if (!wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    const totalScrollable = wrapperRef.current.offsetHeight - window.innerHeight;
    const targets = [0.05, 0.28, 0.49, 0.69, 0.92];
    const targetProgress = targets[idx] ?? 0.05;
    const targetY = window.scrollY + rect.top + targetProgress * totalScrollable;
    window.scrollTo({ top: targetY, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  // Mobile Purpose-Built Vertical Experience
  if (tier === 'mobile') {
    return (
      <section
        id="journey"
        ref={wrapperRef}
        aria-label={t.journey.eyebrow}
        className="border-y border-oval-navy/10 bg-[#020A18] px-5 py-20 text-white"
      >
        <div className="mx-auto max-w-xl">
          <p className="font-mono text-[11px] font-semibold tracking-[0.22em] text-oval-sky uppercase">
            {t.journey.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-editorial text-white">
            {t.journey.sectionTitle}
          </h2>

          <div className="mt-10 space-y-8">
            {acts.map((act, idx) => (
              <div
                key={act.index}
                className="overflow-hidden border border-white/15 bg-white/[0.03]"
              >
                <div className="relative h-56 w-full overflow-hidden bg-[#072640]">
                  {idx === 0 && (
                    <img
                      src="/images/air-approach.jpg?v=2"
                      alt={act.title}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  )}
                  {idx === 1 && (
                    <img
                      src="/images/ocean-vessel-topdown.jpg"
                      alt={act.title}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  )}
                  {idx === 2 && (
                    <img
                      src="/images/road-freight.jpg?v=2"
                      alt={act.title}
                      className="h-full w-full object-cover bg-[#EFF5FC]"
                      loading="lazy"
                    />
                  )}
                  {idx === 3 && (
                    <img
                      src="/images/iso-container.jpg?v=2"
                      alt={act.title}
                      className="h-full w-full object-cover bg-[#EEF4FB]"
                      loading="lazy"
                    />
                  )}
                  {idx === 4 && (
                    <img
                      src="/images/warehouse-cutaway.jpg"
                      alt={act.title}
                      className="h-full w-full object-cover bg-white"
                      loading="lazy"
                    />
                  )}
                  <span className="absolute left-3 top-3 bg-[#020A18]/80 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-oval-sky backdrop-blur-sm">
                    {act.index} · {act.speedLabel}
                  </span>
                </div>
                <div className="p-6">
                  <p className="font-mono text-[10px] tracking-[0.2em] text-oval-sky uppercase">
                    {act.phase}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold text-white">{act.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-blue-100/75">{act.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Desktop & Tablet Crisp 400vh 5-Act Physical Journey (Light -> Dark -> Light -> Dark -> Light)
  return (
    <section
      id="journey"
      ref={wrapperRef}
      aria-label={t.journey.eyebrow}
      className="relative h-[400vh] bg-white"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* ================= ACT 01: AIR FREIGHT FLYING TOWARD CAMERA ================= */}
        <div className="absolute inset-0 z-[1] overflow-hidden bg-[#DFF0FF]">
          <AirApproachVisual
            approachProgressRef={airApproachRef}
            dpr={dpr}
            isVisible={isVisible && actIndex === 0}
            webglSupported={webglSupported && hasMounted}
            reducedMotion={reducedMotion}
            shiftRight
            showTelemetry={false}
          />
          <div className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-r from-white/90 via-white/45 via-38% to-transparent" />
        </div>

        {/* ================= ACT 02: SEAMLESS AERIAL OCEAN + TOP-DOWN VESSEL ================= */}
        <div
          ref={act2CurtainRef}
          className="absolute inset-0 z-[2] overflow-hidden bg-[#072640] will-change-[clip-path]"
          style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        >
          <div className="pointer-events-none absolute -inset-12 z-0 opacity-90" aria-hidden="true">
            <img
              src="/images/ocean-vessel-topdown.jpg"
              alt=""
              className="h-full w-full scale-125 object-cover object-[12%_50%] blur-2xl brightness-75 saturate-110"
            />
          </div>

          <div
            ref={act2ShipRef}
            className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center will-change-transform"
            style={{ transform: 'translate3d(12%, 12%, 0) scale(0.98)' }}
          >
            <div
              className="relative h-[112vh] w-[760px] max-w-[78vw] overflow-hidden"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 22%, black 78%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 22%, black 78%, transparent 100%)',
              }}
            >
              <img
                src="/images/ocean-vessel-topdown.jpg"
                alt=""
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          {webglSupported && hasMounted && (
            <div className="pointer-events-none absolute inset-0 z-[2]">
              <CanvasErrorBoundary scene="ocean">
                <Suspense fallback={null}>
                  <OceanWakeScene
                    dpr={dpr}
                    isVisible={isVisible && actIndex === 1}
                    reducedMotion={reducedMotion}
                    shipCenterX={1.35}
                  />
                </Suspense>
              </CanvasErrorBoundary>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-r from-[#04182B]/90 via-[#04182B]/45 via-38% to-transparent" />
        </div>

        {/* ================= ACT 03: 3D ISOMETRIC DRIVING HIGHWAY + BRANDED OVAL TRUCK ================= */}
        <div
          ref={act3CurtainRef}
          className="absolute inset-0 z-[3] overflow-hidden bg-[#F2F7FD] will-change-[clip-path]"
          style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        >
          {/* Real-Time Three.js 3D Isometric Elevated Viaduct, Moving Lane Dashes & Passing Gantry Arches */}
          {webglSupported && hasMounted && (
            <div className="pointer-events-none absolute inset-0 z-[1]">
              <CanvasErrorBoundary scene="hero">
                <Suspense fallback={null}>
                  <RoadHighwayScene
                    dpr={dpr}
                    isVisible={isVisible && actIndex === 2}
                    roadProgressRef={roadApproachRef}
                    reducedMotion={reducedMotion}
                  />
                </Suspense>
              </CanvasErrorBoundary>
            </div>
          )}

          {/* Left & Bottom Crisp Readability Gradients (Keeps Truck & Road Ahead 100% Sharp) */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-[48%] bg-gradient-to-r from-white via-white/95 via-68% to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-24 bg-gradient-to-t from-white via-white/90 to-transparent" />

          {/* Photorealistic Branded OVAL GLOBAL Semi-Truck Centered in Right Lane with Spinning 3D Wheels */}
          <div className="pointer-events-none absolute inset-0 z-[3] flex items-center justify-end pr-[3.5vw] pt-[12vh]">
            <div
              ref={act3RoadRef}
              className="relative w-[49vw] max-w-[630px] will-change-transform"
              style={{
                transform: 'translate3d(11%, -5.8%, 0) scale(0.86)',
              }}
            >
              <DrivingTruckVisual
                roadProgressRef={roadApproachRef}
                isVisible={isVisible && actIndex === 2}
                reducedMotion={reducedMotion}
              />
            </div>
          </div>

          {/* Live 4-Milestone Overland Highway Route Progress Card (Bottom-Right) */}
          <div className="pointer-events-none absolute bottom-24 right-8 z-[4] hidden w-[360px] border border-oval-navy/12 bg-white/95 px-5 py-3.5 shadow-[0_14px_38px_rgba(0,43,91,0.10)] backdrop-blur-md lg:block lg:right-14">
            <div className="flex items-center justify-between font-mono text-[10px] font-bold tracking-wider uppercase">
              <span className="text-oval-royal">
                {language === 'tr'
                  ? 'CANLI KARAYOLU GÜZERGÂHI'
                  : language === 'fr'
                    ? 'ITINÉRAIRE ROUTIER EN DIRECT'
                    : 'LIVE OVERLAND ROUTE'}
              </span>
              <span ref={act3RouteKmRef} className="text-oval-navy">
                0 KM
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-oval-navy/10">
              <div
                ref={act3RouteFillRef}
                className="h-full rounded-full bg-gradient-to-r from-oval-royal to-oval-sky"
                style={{ width: '0%' }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[9px] font-semibold tracking-wider text-oval-muted uppercase">
              <span>{language === 'tr' ? 'FABRİKA' : language === 'fr' ? 'USINE' : 'FACTORY'}</span>
              <span>{language === 'tr' ? 'OTOYOL' : language === 'fr' ? 'AUTOROUTE' : 'HIGHWAY'}</span>
              <span>{language === 'tr' ? 'GÜMRÜK' : language === 'fr' ? 'DOUANE' : 'CUSTOMS'}</span>
              <span>{language === 'tr' ? 'LİMAN' : language === 'fr' ? 'PORT' : 'PORT'}</span>
            </div>
          </div>
        </div>

        {/* ================= ACT 04: DARK INDUSTRIAL ISO CONTAINER STAGE ================= */}
        <div
          ref={act4CurtainRef}
          className="absolute inset-0 z-[4] overflow-hidden bg-[#03132A] will-change-[clip-path]"
          style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        >
          <div className="absolute inset-0 editorial-grid-dark opacity-70" />
          <div
            className="pointer-events-none absolute right-[12%] top-1/2 h-[540px] w-[540px] -translate-y-1/2 rounded-full bg-oval-royal/25 blur-[120px]"
            aria-hidden="true"
          />

          <div
            ref={act4ContainerRef}
            className="absolute inset-0 flex items-center justify-end pr-6 will-change-transform lg:pr-14"
            style={{ transform: 'translate3d(6%, 0%, 0) scale(1)' }}
          >
            <div className="relative h-[64vh] w-[58vw] max-w-[820px] overflow-hidden border border-white/15 bg-[#061C3D] shadow-[0_30px_90px_rgba(0,0,0,0.45)]">
              <img
                src="/images/iso-container.jpg?v=2"
                alt="ISO 40FT High Cube Container"
                className="h-full w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#020A18]/90 via-[#020A18]/50 to-transparent px-6 pb-5 pt-14 font-mono text-[11px] text-white">
                <span className="text-oval-sky">ISO 668 · 40&apos; HIGH CUBE</span>
                <span>12.03 × 2.35 × 2.69 M · 76.3 M³</span>
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#03132A] via-[#03132A]/75 via-36% to-transparent" />
        </div>

        {/* ================= ACT 05: ARCHITECTURAL WAREHOUSE CUTAWAY PEEL ================= */}
        <div
          ref={act5CurtainRef}
          className="absolute inset-0 z-[5] overflow-hidden bg-white will-change-[clip-path]"
          style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        >
          <div className="absolute inset-0 editorial-grid opacity-45" />

          <div
            ref={act5ScaleRef}
            className="absolute inset-0 flex items-center justify-end pr-6 will-change-transform lg:pr-14"
            style={{ transform: 'scale(0.98)' }}
          >
            <div className="relative h-[78vh] w-[72vw] max-w-5xl">
              <img
                src="/images/warehouse-exterior.jpg"
                alt=""
                className="absolute inset-0 h-full w-full object-contain"
              />

              <div
                ref={act5CutawayLayerRef}
                className="absolute inset-0 will-change-[clip-path]"
                style={{ clipPath: 'inset(0% 100% 0% 0%)' }}
              >
                <img
                  src="/images/warehouse-cutaway.jpg"
                  alt=""
                  className="h-full w-full object-contain"
                />
              </div>

              <div
                ref={act5LaserRef}
                className="pointer-events-none absolute inset-y-8 w-[2px] bg-gradient-to-b from-transparent via-oval-royal to-transparent shadow-[0_0_18px_#0057FF]"
                style={{ left: '0%', opacity: 0 }}
              />
            </div>
          </div>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white via-white/80 via-35% to-transparent" />
        </div>

        {/* ================= PERSISTENT SWISS-GRID NARRATIVE & TELEMETRY HUD ================= */}
        <div
          className={`pointer-events-none relative z-20 mx-auto flex h-full w-full max-w-[1400px] flex-col justify-between px-8 pb-8 pt-24 transition-colors duration-300 lg:px-14 ${
            activeAct.dark ? 'text-white' : 'text-oval-navy'
          }`}
        >
          <div className="flex items-start justify-between gap-6">
            <div>
              <p
                className={`font-mono text-[11px] font-semibold tracking-[0.22em] uppercase ${
                  activeAct.dark ? 'text-oval-sky' : 'text-oval-royal'
                }`}
              >
                {t.journey.eyebrow}
              </p>
            </div>

            <div
              className={`border px-4 py-2 font-mono text-[11px] tracking-[0.16em] uppercase backdrop-blur-md transition-colors duration-300 ${
                activeAct.dark
                  ? 'border-white/15 bg-[#020A18]/70 text-oval-sky'
                  : 'border-oval-navy/15 bg-white/85 text-oval-royal'
              }`}
            >
              <span ref={telemetryRef}>{activeAct.telemetry}</span>
            </div>
          </div>

          <div className="my-auto max-w-md lg:max-w-lg">
            <div className="flex items-center gap-3 font-mono text-xs font-bold">
              <span className={activeAct.dark ? 'text-oval-sky' : 'text-oval-royal'}>
                {activeAct.index} / 05
              </span>
              <span
                className={`h-[1px] w-10 ${
                  activeAct.dark ? 'bg-white/25' : 'bg-oval-navy/25'
                }`}
              />
              <span
                className={`text-[11px] tracking-[0.2em] uppercase ${
                  activeAct.dark ? 'text-blue-200/75' : 'text-oval-muted'
                }`}
              >
                {activeAct.phase}
              </span>
            </div>

            <h2 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-[-0.035em] lg:text-5xl">
              {activeAct.title}
            </h2>

            <p
              className={`mt-5 max-w-md text-base leading-relaxed ${
                activeAct.dark ? 'text-blue-100/80' : 'text-oval-muted'
              }`}
            >
              {activeAct.description}
            </p>

            {actIndex === 4 && (
              <div className="mt-6 inline-flex items-center gap-3 border border-oval-royal/25 bg-oval-ice/80 px-4 py-2 font-mono text-[11px] font-semibold text-oval-royal uppercase">
                <span>
                  {language === 'tr'
                    ? 'MİMARİ KESİT AÇILIMI'
                    : language === 'fr'
                      ? 'COUPE ARCHITECTURALE'
                      : 'ARCHITECTURAL CUTAWAY'}
                </span>
                <span ref={act5PctRef}>0%</span>
              </div>
            )}
          </div>

          {/* Bottom Interactive 5-Act Swiss Progress Rail */}
          <div className="pointer-events-auto grid grid-cols-5 gap-3 border-t border-current/15 pt-4">
            {acts.map((act, idx) => {
              const isCurrent = idx === actIndex;
              return (
                <button
                  key={act.index}
                  type="button"
                  onClick={() => jumpToAct(idx)}
                  data-cursor="JUMP"
                  className={`group text-left transition-opacity ${
                    isCurrent ? 'opacity-100' : 'opacity-55 hover:opacity-90'
                  }`}
                >
                  <div
                    className={`mb-2.5 h-[2px] w-full overflow-hidden ${
                      activeAct.dark ? 'bg-white/15' : 'bg-oval-navy/15'
                    }`}
                  >
                    <div
                      ref={(el) => {
                        progressBarRefs.current[idx] = el;
                      }}
                      className={`h-full ${activeAct.dark ? 'bg-oval-sky' : 'bg-oval-royal'}`}
                      style={{ width: '0%' }}
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold lg:text-[11px]">
                      {act.index} — {act.shortLabel}
                    </span>
                    <span className="hidden font-mono text-[10px] opacity-70 xl:inline">
                      {act.speedLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
