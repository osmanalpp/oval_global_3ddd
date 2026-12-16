import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../i18n/LanguageContext';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { ScrubbedTextReveal } from './ScrubbedTextReveal';

const ValueIcon: React.FC<{ index: number }> = ({ index }) => {
  if (index === 0) {
    // Global Connectivity: Orbital meridian lines
    return (
      <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="18" stroke="#002B5B" strokeWidth="1.6" />
        <ellipse
          cx="24"
          cy="24"
          rx="18"
          ry="7.5"
          stroke="#0057FF"
          strokeWidth="1.6"
          className="origin-center transition-transform duration-500 group-hover:rotate-12"
        />
        <ellipse cx="24" cy="24" rx="8" ry="18" stroke="#38BDF8" strokeWidth="1.5" />
        <circle cx="35" cy="18" r="2.8" fill="#0057FF" />
      </svg>
    );
  }
  if (index === 1) {
    // Reliable Operations: Precision isometric cube / shield alignment
    return (
      <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <polygon
          points="24,6 40,15 40,33 24,42 8,33 8,15"
          stroke="#002B5B"
          strokeWidth="1.6"
        />
        <polyline points="8,15 24,24 40,15" stroke="#0057FF" strokeWidth="1.6" />
        <line x1="24" y1="24" x2="24" y2="42" stroke="#0057FF" strokeWidth="1.6" />
        <circle
          cx="24"
          cy="24"
          r="3.2"
          fill="#38BDF8"
          className="transition-transform duration-300 group-hover:scale-125 origin-center"
        />
      </svg>
    );
  }
  if (index === 2) {
    // Tailored Logistics Solutions: Modular interlocking freight blocks
    return (
      <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="7" y="10" width="14" height="14" stroke="#002B5B" strokeWidth="1.6" />
        <rect
          x="25"
          y="10"
          width="16"
          height="10"
          stroke="#0057FF"
          strokeWidth="1.6"
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
        <rect
          x="7"
          y="28"
          width="18"
          height="10"
          stroke="#38BDF8"
          strokeWidth="1.6"
          className="transition-transform duration-300 group-hover:-translate-y-0.5"
        />
        <rect x="29" y="24" width="12" height="14" stroke="#002B5B" strokeWidth="1.6" />
      </svg>
    );
  }
  // Customer-Focused Service: Connected compass / direct vector
  return (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="17" stroke="#002B5B" strokeWidth="1.6" strokeDasharray="3 3" />
      <circle cx="24" cy="24" r="8" stroke="#0057FF" strokeWidth="1.8" />
      <line
        x1="24"
        y1="7"
        x2="24"
        y2="16"
        stroke="#0057FF"
        strokeWidth="1.6"
        className="transition-transform duration-300 group-hover:-translate-y-1"
      />
      <line x1="24" y1="32" x2="24" y2="41" stroke="#38BDF8" strokeWidth="1.6" />
      <line x1="7" y1="24" x2="16" y2="24" stroke="#38BDF8" strokeWidth="1.6" />
      <line x1="32" y1="24" x2="41" y2="24" stroke="#0057FF" strokeWidth="1.6" />
    </svg>
  );
};

export const WhyChooseUsSection: React.FC = () => {
  const { t } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <section
      aria-labelledby="why-us-heading"
      className="border-t border-oval-navy/10 bg-[#F8FBFF] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-end gap-8 pb-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold tracking-[0.22em] text-oval-royal uppercase">
              {t.whyUs.eyebrow}
            </p>
            <ScrubbedTextReveal
              as="h2"
              id="why-us-heading"
              theme="light"
              className="mt-4 font-display text-4xl font-bold leading-[1.02] tracking-[-0.04em] sm:text-5xl"
            >
              {t.whyUs.headline}
            </ScrubbedTextReveal>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-oval-muted">{t.whyUs.subtitle}</p>
          </div>
        </div>

        {/* Clean Editorial Grid with Thin Dividers — No Generic Oversized Cards */}
        <div className="grid grid-cols-1 border-y border-oval-navy/15 sm:grid-cols-2 lg:grid-cols-4">
          {t.whyUs.items.map((item, idx) => (
            <motion.div
              key={item.index}
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: idx * 0.08 }}
              className={`group flex flex-col justify-between border-oval-navy/15 py-10 transition-colors hover:bg-white sm:px-8 ${
                idx > 0 ? 'border-t sm:border-t-0' : ''
              } ${idx % 2 === 1 ? 'sm:border-l' : ''} ${
                idx >= 2 ? 'sm:border-t lg:border-t-0' : ''
              } ${idx > 0 ? 'lg:border-l' : ''} px-2`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-oval-royal">
                    {item.index}
                  </span>
                  <div className="transition-transform duration-300 group-hover:-translate-y-1">
                    <ValueIcon index={idx} />
                  </div>
                </div>

                <h3 className="mt-10 font-display text-xl font-bold tracking-editorial text-oval-navy">
                  {item.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-oval-muted">
                  {item.description}
                </p>
              </div>

              <div className="mt-10 h-[2px] w-8 bg-oval-navy/15 transition-all duration-300 group-hover:w-16 group-hover:bg-oval-royal" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
