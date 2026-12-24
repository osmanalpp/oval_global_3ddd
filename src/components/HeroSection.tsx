import React, { Suspense, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowDown } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useWebGLSupport } from '../hooks/useWebGLSupport';
import { useDeviceTier } from '../hooks/useDeviceTier';
import { useInViewRender } from '../hooks/useInViewRender';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { MagneticButton } from './MagneticButton';
import { IataBadgeMark, TioBadgeMark } from './AccreditationMarks';

gsap.registerPlugin(ScrollTrigger);

const HeroAtmosphereCanvas = React.lazy(() =>
  import('../three/scenes/HeroAtmosphereCanvas').then((m) => ({
    default: m.HeroAtmosphereCanvas,
  }))
);

export const HeroSection: React.FC = () => {
  const { t } = useLanguage();
  const webglSupported = useWebGLSupport();
  const { tier } = useDeviceTier();
  const reducedMotion = usePrefersReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const copyLayerRef = useRef<HTMLDivElement>(null);
  const { isVisible } = useInViewRender(sectionRef, '120px 0px');

  // Subtle GPU-accelerated mouse parallax + GSAP scroll-out depth choreography
  useEffect(() => {
    if (reducedMotion) return;

    const section = sectionRef.current;
    const bg = bgLayerRef.current;
    const copy = copyLayerRef.current;
    if (!section || !bg || !copy) return;

    const ctx = gsap.context(() => {
      gsap.to(bg, {
        yPercent: 12,
        scale: 1.09,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(copy, {
        yPercent: -10,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    const onMouseMove = (e: MouseEvent) => {
      if (tier !== 'desktop') return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      gsap.to(bg, {
        x: -nx * 18,
        y: -ny * 10,
        duration: 1.1,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      ctx.revert();
    };
  }, [reducedMotion, tier]);

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="OVAL GLOBAL Hero"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-white"
    >
      {/* Photorealistic 3D Studio Architectural Visualization Layer */}
      <div
        ref={bgLayerRef}
        className="pointer-events-none absolute -inset-4 z-0 will-change-transform"
        aria-hidden="true"
      >
        <img
          src="/images/hero-logistics.jpg"
          alt=""
          className="h-full w-full object-cover object-[72%_center] sm:object-right"
          loading="eager"
        />
      </div>

      {/* Subtle Real-Time WebGL Atmospheric Telemetry Overlay */}
      {webglSupported && tier !== 'mobile' && (
        <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
          <Suspense fallback={null}>
            <HeroAtmosphereCanvas isVisible={isVisible} reducedMotion={reducedMotion} />
          </Suspense>
        </div>
      )}

      {/* Razor-Clean White Left Scrim + Bottom Fade for 100% Unobstructed Typography */}
      <div
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-white via-white/85 via-40% to-transparent lg:via-white/55"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-32 bg-gradient-to-t from-white via-white/70 to-transparent"
        aria-hidden="true"
      />

      {/* Subtle Architectural Swiss Grid */}
      <div
        className="pointer-events-none absolute inset-0 z-[2] editorial-grid opacity-45"
        aria-hidden="true"
      />

      {/* Foreground Editorial Composition */}
      <div
        ref={copyLayerRef}
        className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1400px] flex-col justify-between px-6 pb-8 pt-28 will-change-transform sm:px-10 lg:px-14 lg:pt-36"
      >
        <div className="my-auto max-w-2xl">
          {/* Eyebrow Telemetry Tag */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="mb-7 inline-flex items-center gap-3"
          >
            <span className="h-[2px] w-8 bg-oval-royal" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-oval-royal uppercase">
              {t.hero.eyebrow}
            </span>
          </motion.div>

          {/* Masked Line-by-Line Monumental Editorial Headline (Extra Top Padding Preserves Turkish Ö/Ü/İ/Ğ Diacritics) */}
          <h1 className="font-display text-[2.85rem] font-bold leading-[1.14] tracking-[-0.035em] text-oval-navy sm:text-6xl lg:text-[4.65rem]">
            <span className="block overflow-hidden pb-1 pt-[0.16em] -mt-[0.16em]">
              <motion.span
                initial={reducedMotion ? false : { y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.9, delay: 0.82, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                {t.hero.headlineLine1Prefix}
                <span className="text-oval-royal">{t.hero.headlineLine1Highlight}</span>
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-2 pt-[0.16em] -mt-[0.16em]">
              <motion.span
                initial={reducedMotion ? false : { y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.9, delay: 0.94, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                {t.hero.headlineLine2Prefix}
                <span className="text-oval-royal">{t.hero.headlineLine2Highlight}</span>
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.06, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 max-w-lg text-base leading-relaxed text-oval-muted sm:text-lg"
          >
            {t.hero.description}
          </motion.p>

          {/* Magnetic Pill / Swiss Editorial CTAs */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              asAnchor
              href="#quote"
              data-cursor="QUOTE"
              className="focus-ring group inline-flex items-center gap-3 rounded-full bg-oval-navy px-8 py-4 text-xs font-semibold tracking-[0.14em] text-white uppercase shadow-[0_14px_35px_rgba(0,43,91,0.18)] transition-all duration-300 hover:bg-oval-royal"
            >
              <span>{t.hero.primaryCta}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </MagneticButton>

            <MagneticButton
              asAnchor
              href="#services"
              data-cursor="EXPLORE"
              className="focus-ring inline-flex items-center gap-2.5 rounded-full border border-oval-navy/20 bg-white/85 px-8 py-4 text-xs font-semibold tracking-[0.14em] text-oval-navy uppercase backdrop-blur-sm transition-all duration-300 hover:border-oval-royal hover:text-oval-royal"
            >
              <span>{t.hero.secondaryCta}</span>
            </MagneticButton>
          </motion.div>
          {/* Verified IATA & TİO Authority Strip */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 1.24 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <a
              href="#certifications"
              className="focus-ring inline-flex items-center gap-2.5 border border-oval-navy/12 bg-white/90 px-3.5 py-2 backdrop-blur-sm transition-colors hover:border-oval-royal/40"
            >
              <IataBadgeMark className="h-6 w-auto" />
              <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-oval-navy uppercase">
                IATA Accredited Agent
              </span>
            </a>
            <a
              href="#certifications"
              className="focus-ring inline-flex items-center gap-2.5 border border-oval-navy/12 bg-white/90 px-3.5 py-2 backdrop-blur-sm transition-colors hover:border-red-300"
            >
              <TioBadgeMark className="h-6 w-auto" />
              <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-oval-navy uppercase">
                TİO Yetki Belgesi
              </span>
            </a>
          </motion.div>
        </div>

        {/* Bottom Swiss-Grid Metadata Rail + Scroll Prompt */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 1.28 }}
          className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-oval-navy/10 pt-5 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-4 font-mono text-[10px] font-medium tracking-[0.18em] text-oval-muted uppercase">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-oval-royal" />
            <span>{t.hero.sceneCaption}</span>
          </div>

          <a
            href="#journey"
            data-cursor="SCROLL"
            className="focus-ring group inline-flex items-center gap-3 font-mono text-[11px] font-semibold tracking-[0.18em] text-oval-navy uppercase transition-colors hover:text-oval-royal"
          >
            <span>{t.hero.scrollIndicator}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-oval-navy/20 bg-white/90 transition-all duration-300 group-hover:border-oval-royal group-hover:bg-oval-royal group-hover:text-white">
              <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
            </span>
          </a>
        </motion.div>
      </div>
    </section>
  );
};
