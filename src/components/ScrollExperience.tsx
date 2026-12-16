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

gsap.registerPlugin(ScrollTrigger);

const OceanWakeScene = React.lazy(() =>
  import('../three/scenes/OceanWakeScene').then((m) => ({ default: m.OceanWakeScene }))
);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Zero-Re-Render 60fps 4-Act Physical Logistics Journey:
 * 01 — AIR FREIGHT: Approaching freighter flying toward camera
 * 02 — OCEAN FREIGHT: Seamless aerial top-down container vessel & WebGL sea glints
 * 03 — CONTAINER OPERATIONS: Studio ISO 40FT High Cube container showcase
 * 04 — WAREHOUSING CUTAWAY: Seamless exterior -> interior architectural cutaway peel
 *
 * (The single interactive 3D Turkey -> Africa Globe lives exclusively in #network below,
 * eliminating visual duplication and freeing a WebGL context for ultra-smooth scrolling.)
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
  const act2CurtainRef = useRef<HTMLDivElement>(null);
  const act2ShipRef = useRef<HTMLDivElement>(null);
  const act3CurtainRef = useRef<HTMLDivElement>(null);
  const act3ContainerRef = useRef<HTMLDivElement>(null);
  const act4CurtainRef = useRef<HTMLDivElement>(null);
  const act4ScaleRef = useRef<HTMLDivElement>(null);
  const act4CutawayLayerRef = useRef<HTMLDivElement>(null);
  const act4LaserRef = useRef<HTMLDivElement>(null);
  const act4PctRef = useRef<HTMLSpanElement>(null);
  const telemetryRef = useRef<HTMLSpanElement>(null);
  const progressBarRefs = useRef<(HTMLDivElement | null)[]>([]);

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
      index: '04',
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
      const act1Local = clamp01(p / 0.24);
      const act2Reveal = clamp01((p - 0.20) / 0.06);
      const act2Local = clamp01((p - 0.24) / 0.25);
      const act3Reveal = clamp01((p - 0.45) / 0.06);
      const act3Local = clamp01((p - 0.49) / 0.25);
      const act4Reveal = clamp01((p - 0.70) / 0.06);
      const act4Cutaway = clamp01((p - 0.76) / 0.20);

      airApproachRef.current = act1Local;

      // Act 02: Ocean Curtain & Ship Glide
      if (act2CurtainRef.current) {
        act2CurtainRef.current.style.clipPath = `inset(${((1 - act2Reveal) * 100).toFixed(2)}% 0% 0% 0%)`;
      }
      if (act2ShipRef.current && !reducedMotion) {
        const yPct = (0.5 - act2Local) * 24;
        const sc = 0.98 + act2Local * 0.08;
        act2ShipRef.current.style.transform = `translate3d(12%, ${yPct.toFixed(2)}%, 0) scale(${sc.toFixed(3)})`;
      }

      // Act 03: ISO Container Studio Zoom & Glide
      if (act3CurtainRef.current) {
        act3CurtainRef.current.style.clipPath = `inset(${((1 - act3Reveal) * 100).toFixed(2)}% 0% 0% 0%)`;
      }
      if (act3ContainerRef.current && !reducedMotion) {
        const sc = 1.0 + act3Local * 0.1;
        const tx = 6 - act3Local * 5;
        act3ContainerRef.current.style.transform = `translate3d(${tx.toFixed(2)}%, 0%, 0) scale(${sc.toFixed(3)})`;
      }

      // Act 04: Warehouse Cutaway Peel
      if (act4CurtainRef.current) {
        act4CurtainRef.current.style.clipPath = `inset(${((1 - act4Reveal) * 100).toFixed(2)}% 0% 0% 0%)`;
      }
      if (act4ScaleRef.current) {
        act4ScaleRef.current.style.transform = `scale(${(0.98 + act4Cutaway * 0.06).toFixed(3)})`;
      }
      if (act4CutawayLayerRef.current) {
        act4CutawayLayerRef.current.style.clipPath = `inset(0% ${((1 - act4Cutaway) * 100).toFixed(2)}% 0% 0%)`;
      }
      if (act4LaserRef.current) {
        const showLaser = act4Cutaway > 0.03 && act4Cutaway < 0.97;
        act4LaserRef.current.style.opacity = showLaser ? '1' : '0';
        act4LaserRef.current.style.left = `${(act4Cutaway * 100).toFixed(2)}%`;
      }
      if (act4PctRef.current) {
        act4PctRef.current.textContent = `${Math.round(act4Cutaway * 100)}%`;
      }

      for (let i = 0; i < 4; i++) {
        const bar = progressBarRefs.current[i];
        if (bar) {
          const fill = clamp01((p - i * 0.25) / 0.25) * 100;
          bar.style.width = `${fill.toFixed(1)}%`;
        }
      }

      const nextAct = p < 0.245 ? 0 : p < 0.495 ? 1 : p < 0.745 ? 2 : 3;
      if (nextAct === 0 && telemetryRef.current) {
        const dist = (3.8 - act1Local * 3.4).toFixed(1);
        const spd = Math.round(835 + act1Local * 85);
        telemetryRef.current.textContent = `DIST ${dist} KM · ${spd} KM/H · AFRICA AIR CORRIDOR`;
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
    const targetProgress = idx === 0 ? 0.05 : idx === 1 ? 0.36 : idx === 2 ? 0.62 : 0.92;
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
                      src="/images/air-approach.jpg"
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
                      src="/images/iso-container.jpg"
                      alt={act.title}
                      className="h-full w-full object-cover bg-[#EEF4FB]"
                      loading="lazy"
                    />
                  )}
                  {idx === 3 && (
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

  // Desktop & Tablet Crisp 320vh 4-Act Physical Journey (Zero Duplicate Globe)
  return (
    <section
      id="journey"
      ref={wrapperRef}
      aria-label={t.journey.eyebrow}
      className="relative h-[320vh] bg-white"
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

        {/* ================= ACT 03: DARK INDUSTRIAL ISO CONTAINER STAGE ================= */}
        <div
          ref={act3CurtainRef}
          className="absolute inset-0 z-[3] overflow-hidden bg-[#03132A] will-change-[clip-path]"
          style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        >
          <div className="absolute inset-0 editorial-grid-dark opacity-70" />
          <div
            className="pointer-events-none absolute right-[12%] top-1/2 h-[540px] w-[540px] -translate-y-1/2 rounded-full bg-oval-royal/25 blur-[120px]"
            aria-hidden="true"
          />

          <div
            ref={act3ContainerRef}
            className="absolute inset-0 flex items-center justify-end pr-6 will-change-transform lg:pr-14"
            style={{ transform: 'translate3d(6%, 0%, 0) scale(1)' }}
          >
            <div className="relative h-[64vh] w-[58vw] max-w-[820px] overflow-hidden border border-white/15 bg-[#061C3D] shadow-[0_30px_90px_rgba(0,0,0,0.45)]">
              <img
                src="/images/iso-container.jpg"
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

        {/* ================= ACT 04: ARCHITECTURAL WAREHOUSE CUTAWAY PEEL ================= */}
        <div
          ref={act4CurtainRef}
          className="absolute inset-0 z-[4] overflow-hidden bg-white will-change-[clip-path]"
          style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        >
          <div className="absolute inset-0 editorial-grid opacity-45" />

          <div
            ref={act4ScaleRef}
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
                ref={act4CutawayLayerRef}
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
                ref={act4LaserRef}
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
                {activeAct.index} / 04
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

            {actIndex === 3 && (
              <div className="mt-6 inline-flex items-center gap-3 border border-oval-royal/25 bg-oval-ice/80 px-4 py-2 font-mono text-[11px] font-semibold text-oval-royal uppercase">
                <span>
                  {language === 'tr'
                    ? 'MİMARİ KESİT AÇILIMI'
                    : language === 'fr'
                      ? 'COUPE ARCHITECTURALE'
                      : 'ARCHITECTURAL CUTAWAY'}
                </span>
                <span ref={act4PctRef}>0%</span>
              </div>
            )}
          </div>

          {/* Bottom Interactive 4-Act Swiss Progress Rail */}
          <div className="pointer-events-auto grid grid-cols-4 gap-3 border-t border-current/15 pt-4">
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
                    <span className="font-mono text-[11px] font-bold">
                      {act.index} — {act.shortLabel}
                    </span>
                    <span className="hidden font-mono text-[10px] opacity-70 lg:inline">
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
