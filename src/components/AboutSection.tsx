import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../i18n/LanguageContext';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { ScrubbedTextReveal } from './ScrubbedTextReveal';

export const AboutSection: React.FC = () => {
  const { t } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-hidden bg-white py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold tracking-[0.22em] text-oval-royal uppercase">
              {t.about.eyebrow}
            </p>
            <ScrubbedTextReveal
              as="h2"
              id="about-heading"
              theme="light"
              className="mt-4 font-display text-4xl font-bold leading-[1.0] tracking-[-0.04em] sm:text-5xl lg:text-[4rem]"
            >
              {t.about.headline}
            </ScrubbedTextReveal>
            <p className="mt-8 max-w-2xl font-display text-xl font-medium leading-snug text-oval-navy/90 sm:text-2xl">
              {t.about.lead}
            </p>
            <div className="mt-8 grid grid-cols-1 gap-6 text-sm leading-relaxed text-oval-muted sm:grid-cols-2 sm:text-base">
              <p>{t.about.bodyPrimary}</p>
              <p>{t.about.bodySecondary}</p>
            </div>
          </div>

          {/* Swiss Architectural Orbital Graphic Panel */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col justify-between border border-oval-navy/12 bg-gradient-to-br from-oval-ice/80 via-white to-blue-50/50 p-8 editorial-grid lg:col-span-5 lg:p-10"
          >
            <span className="pointer-events-none absolute left-3 top-2 font-mono text-xs text-oval-royal/60">
              +
            </span>
            <span className="pointer-events-none absolute right-3 top-2 font-mono text-xs text-oval-royal/60">
              +
            </span>

            <svg viewBox="0 0 380 240" fill="none" className="w-full" aria-hidden="true">
              <line x1="16" y1="205" x2="364" y2="205" stroke="#002B5B" strokeOpacity="0.18" />
              <line
                x1="190"
                y1="20"
                x2="190"
                y2="220"
                stroke="#002B5B"
                strokeOpacity="0.1"
                strokeDasharray="4 4"
              />
              <ellipse
                cx="190"
                cy="120"
                rx="132"
                ry="68"
                stroke="#002B5B"
                strokeWidth="1.5"
                strokeOpacity="0.22"
                transform="rotate(-14 190 120)"
              />
              <ellipse
                cx="190"
                cy="120"
                rx="96"
                ry="48"
                stroke="#0057FF"
                strokeWidth="2"
                transform="rotate(-14 190 120)"
              />
              <ellipse
                cx="190"
                cy="120"
                rx="54"
                ry="92"
                stroke="#38BDF8"
                strokeWidth="1.6"
                strokeDasharray="5 5"
                transform="rotate(-14 190 120)"
              />
              <rect x="74" y="132" width="38" height="22" fill="#002B5B" />
              <rect x="82" y="114" width="22" height="18" fill="#0057FF" />
              <circle cx="282" cy="96" r="8" fill="#0057FF" />
              <circle cx="282" cy="96" r="16" stroke="#38BDF8" strokeWidth="1.5" />
              <circle cx="190" cy="120" r="6" fill="#002B5B" />
            </svg>

            <blockquote className="mt-6 border-l-2 border-oval-royal pl-5 font-display text-base font-semibold leading-snug text-oval-navy sm:text-lg">
              “{t.about.statementQuote}”
            </blockquote>
          </motion.div>
        </div>

        {/* Operational Philosophy Swiss Hairline Row */}
        <div className="mt-20 border-t border-oval-navy/12 pt-12">
          <p className="font-mono text-[11px] font-semibold tracking-[0.2em] text-oval-muted uppercase">
            {t.about.pillarsTitle}
          </p>
          <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-oval-navy/12">
            {t.about.pillars.map((pillar, idx) => (
              <motion.div
                key={pillar.code}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, delay: idx * 0.08 }}
                className={`${idx === 0 ? 'md:pr-10' : idx === 1 ? 'md:px-10' : 'md:pl-10'}`}
              >
                <span className="font-mono text-xs font-bold text-oval-royal">{pillar.code}</span>
                <h3 className="mt-3 font-display text-xl font-bold tracking-editorial text-oval-navy">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-oval-muted">
                  {pillar.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
