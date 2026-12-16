import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../i18n/LanguageContext';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { ScrubbedTextReveal } from './ScrubbedTextReveal';

/**
 * Custom isometric 3D-inspired architectural SVGs for each of the 4 logistics steps:
 * 01 Cargo Box, 02 Aircraft / Route, 03 Container Ship, 04 Warehouse Building.
 */
const ProcessIsometricGraphic: React.FC<{ stepIndex: number }> = ({ stepIndex }) => {
  if (stepIndex === 0) {
    // 01: Isometric Cargo Box
    return (
      <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <polygon points="32,10 54,21 32,32 10,21" fill="#EAF2FF" stroke="#002B5B" strokeWidth="1.6" />
        <polygon points="10,21 32,32 32,54 10,43" fill="#FFFFFF" stroke="#002B5B" strokeWidth="1.6" />
        <polygon points="54,21 32,32 32,54 54,43" fill="#0057FF" stroke="#002B5B" strokeWidth="1.6" />
        <line x1="21" y1="15.5" x2="43" y2="26.5" stroke="#0057FF" strokeWidth="2" />
      </svg>
    );
  }
  if (stepIndex === 1) {
    // 02: Isometric Freighter Aircraft & Vector Plan
    return (
      <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M12 44 L52 18" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="3 3" />
        <polygon points="48,18 28,26 16,22 12,25 22,31 20,42 24,44 31,34 45,36 48,33 36,28" fill="#0057FF" stroke="#002B5B" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="50" cy="17" r="3" fill="#002B5B" />
      </svg>
    );
  }
  if (stepIndex === 2) {
    // 03: Isometric Container Vessel
    return (
      <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <polygon points="8,38 56,38 49,49 15,49" fill="#002B5B" />
        <rect x="16" y="29" width="11" height="9" fill="#0057FF" stroke="#FFFFFF" strokeWidth="1.2" />
        <rect x="27" y="29" width="11" height="9" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.2" />
        <rect x="21" y="20" width="11" height="9" fill="#EAF2FF" stroke="#002B5B" strokeWidth="1.2" />
        <rect x="40" y="22" width="8" height="16" fill="#FFFFFF" stroke="#002B5B" strokeWidth="1.4" />
        <path d="M6 53 Q 18 49 32 53 T 58 53" stroke="#0057FF" strokeWidth="1.6" fill="none" />
      </svg>
    );
  }
  // 04: Isometric Modern Warehouse Building
  return (
    <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <polygon points="32,12 56,24 32,36 8,24" fill="#EAF2FF" stroke="#002B5B" strokeWidth="1.6" />
      <polygon points="8,24 32,36 32,52 8,40" fill="#FFFFFF" stroke="#002B5B" strokeWidth="1.6" />
      <polygon points="56,24 32,36 32,52 56,40" fill="#002B5B" stroke="#002B5B" strokeWidth="1.6" />
      <rect x="14" y="33" width="6" height="8" fill="#0057FF" />
      <rect x="22" y="37" width="6" height="8" fill="#38BDF8" />
    </svg>
  );
};

export const LogisticsProcess: React.FC = () => {
  const { t } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <section
      aria-labelledby="process-heading"
      className="relative overflow-hidden border-t border-oval-navy/10 bg-white py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-14">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold tracking-[0.22em] text-oval-royal uppercase">
            {t.process.eyebrow}
          </p>
          <ScrubbedTextReveal
            as="h2"
            id="process-heading"
            theme="light"
            className="mt-4 font-display text-4xl font-bold leading-[1.02] tracking-[-0.04em] sm:text-5xl"
          >
            {t.process.headline}
          </ScrubbedTextReveal>
          <p className="mt-4 text-base leading-relaxed text-oval-muted">{t.process.subtitle}</p>
        </div>

        {/* Desktop Horizontal Connected Route Timeline / Mobile Vertical Timeline */}
        <div className="relative mt-16 lg:mt-20">
          {/* Desktop Animated Horizontal Blue Route Track */}
          <div
            className="pointer-events-none absolute left-8 right-8 top-[44px] hidden h-[2px] bg-oval-ice lg:block"
            aria-hidden="true"
          >
            <motion.div
              initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full origin-left bg-gradient-to-r from-oval-royal via-oval-sky to-oval-navy"
            />
          </div>

          {/* Mobile Vertical Route Track */}
          <div
            className="pointer-events-none absolute bottom-8 left-7 top-8 w-[2px] bg-gradient-to-b from-oval-royal via-oval-sky to-oval-navy lg:hidden"
            aria-hidden="true"
          />

          <ol className="grid grid-cols-1 gap-10 lg:grid-cols-4 lg:gap-8">
            {t.process.steps.map((step, idx) => (
              <motion.li
                key={step.number}
                initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="relative pl-16 lg:pl-0"
              >
                {/* Node Circle + Isometric 3D Element */}
                <div className="flex items-center gap-4 lg:flex-col lg:items-start">
                  <div className="absolute left-0 top-0 flex h-14 w-14 items-center justify-center border border-oval-royal/25 bg-white shadow-sm lg:static lg:h-[88px] lg:w-[88px]">
                    <ProcessIsometricGraphic stepIndex={idx} />
                  </div>
                </div>

                <div className="mt-1 lg:mt-8">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-oval-royal">
                      {step.number}
                    </span>
                    <span className="h-[1px] w-5 bg-oval-navy/20" />
                    <span className="text-[10px] font-semibold tracking-eyebrow text-oval-muted uppercase">
                      {step.tag}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold tracking-editorial text-oval-navy">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-oval-muted">
                    {step.description}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
