import React from 'react';
import { motion } from 'framer-motion';
import { Check, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { IataBadgeMark, TioBadgeMark } from './AccreditationMarks';
import { ScrubbedTextReveal } from './ScrubbedTextReveal';

export const CertificationsSection: React.FC = () => {
  const { t } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <section
      id="certifications"
      aria-labelledby="certifications-heading"
      className="relative border-t border-oval-navy/10 bg-white py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-end gap-8 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold tracking-[0.22em] text-oval-royal uppercase">
              {t.certifications.eyebrow}
            </p>
            <ScrubbedTextReveal
              as="h2"
              id="certifications-heading"
              theme="light"
              className="mt-4 font-display text-4xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-5xl"
            >
              {t.certifications.headline}
            </ScrubbedTextReveal>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-oval-muted">
              {t.certifications.subtitle}
            </p>
          </div>
        </div>

        {/* Two-Column Swiss-Grid Official Accreditation Showcase */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {t.certifications.items.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex flex-col justify-between border border-oval-navy/12 bg-gradient-to-b from-[#FAFCFF] to-white p-7 shadow-[0_18px_50px_rgba(0,43,91,0.05)] sm:p-10"
            >
              {/* Swiss Registration Marks */}
              <span
                className="pointer-events-none absolute left-3 top-2 font-mono text-xs text-oval-royal/50"
                aria-hidden="true"
              >
                +
              </span>
              <span
                className="pointer-events-none absolute right-3 top-2 font-mono text-xs text-oval-royal/50"
                aria-hidden="true"
              >
                +
              </span>

              <div>
                {/* Header Row: Official Emblem + Verified Pill */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-oval-navy/10 pb-6">
                  <div className="flex h-20 items-center justify-center border border-oval-navy/10 bg-white px-5 shadow-sm">
                    {item.id === 'iata' ? (
                      <IataBadgeMark className="h-14 w-auto" />
                    ) : (
                      <TioBadgeMark className="h-14 w-auto" />
                    )}
                  </div>

                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.16em] uppercase ${
                      item.id === 'iata'
                        ? 'border-oval-royal/25 bg-oval-ice/80 text-oval-royal'
                        : 'border-red-200 bg-red-50/80 text-red-700'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>{t.certifications.verifiedLabel}</span>
                  </span>
                </div>

                <p className="mt-6 font-mono text-[10px] font-semibold tracking-[0.2em] text-oval-royal uppercase">
                  {item.badgeCode}
                </p>

                <h3 className="mt-2 font-display text-2xl font-bold tracking-editorial text-oval-navy sm:text-[1.75rem]">
                  {item.title}
                </h3>

                <p className="mt-1 font-mono text-xs font-medium text-oval-muted">
                  {item.authority}
                </p>

                <p className="mt-5 text-sm leading-relaxed text-oval-muted sm:text-base">
                  {item.description}
                </p>
              </div>

              <ul className="mt-7 space-y-2.5 border-t border-oval-navy/10 pt-6">
                {item.highlights.map((hl) => (
                  <li key={hl} className="flex items-start gap-2.5 text-sm font-medium text-oval-navy">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-oval-ice text-oval-royal">
                      <Check className="h-3 w-3 stroke-[2.8]" />
                    </span>
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
