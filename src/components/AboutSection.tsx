import React from 'react';
import { motion } from 'framer-motion';
import { Plane, Ship, Truck, Box, Warehouse } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { ScrubbedTextReveal } from './ScrubbedTextReveal';

export const AboutSection: React.FC = () => {
  const { t, language } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();

  const diagramLabels =
    language === 'tr'
      ? {
          header: 'TÜRKİYE MERKEZLİ KÜRESEL LOJİSTİK AĞI',
          origin: 'TÜRKİYE',
          originSub: 'Küresel Merkez',
          americas: 'Amerika',
          europe: 'Avrupa',
          asia: 'Asya & Orta Doğu',
          africa: 'Afrika (Öncelikli Hat)',
          modes: ['Hava', 'Deniz', 'Karayolu', 'Konteyner', 'Depolama'],
        }
      : language === 'fr'
        ? {
            header: 'RÉSEAU LOGISTIQUE MONDIAL DEPUIS LA TURQUIE',
            origin: 'TURQUIE',
            originSub: 'Hub Mondial',
            americas: 'Amériques',
            europe: 'Europe',
            asia: 'Asie & Moyen-Orient',
            africa: 'Afrique (Axe Prioritaire)',
            modes: ['Aérien', 'Maritime', 'Routier', 'Conteneurs', 'Entrepôt'],
          }
        : {
            header: 'TURKEY-ORIGIN GLOBAL LOGISTICS NETWORK',
            origin: 'TURKEY',
            originSub: 'Global Origin Hub',
            americas: 'Americas',
            europe: 'Europe',
            asia: 'Asia & Middle East',
            africa: 'Africa (Priority Lane)',
            modes: ['Air', 'Ocean', 'Road', 'Container', 'Warehouse'],
          };

  const modeIcons = [Plane, Ship, Truck, Box, Warehouse];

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
              className="mt-4 font-display text-4xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-5xl lg:text-[4rem]"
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

          {/* Global Multimodal Route Blueprint Panel (Worldwide + Gold-Highlighted Africa Corridor) */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col justify-between border border-oval-navy/12 bg-gradient-to-b from-[#F5F9FF] via-white to-[#F8FBFF] p-7 editorial-grid shadow-[0_18px_50px_rgba(0,43,91,0.05)] lg:col-span-5 lg:p-9"
          >
            <span
              className="pointer-events-none absolute left-3 top-2 font-mono text-xs text-oval-royal/60"
              aria-hidden="true"
            >
              +
            </span>
            <span
              className="pointer-events-none absolute right-3 top-2 font-mono text-xs text-oval-royal/60"
              aria-hidden="true"
            >
              +
            </span>

            {/* Panel Header */}
            <div className="flex items-center justify-between border-b border-oval-navy/10 pb-3.5">
              <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-oval-royal uppercase">
                {diagramLabels.header}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-oval-navy">
                <span className="h-2 w-2 rounded-full bg-oval-royal" />
                GLOBAL
              </span>
            </div>

            {/* Clean Architectural Worldwide Corridor Blueprint */}
            <div className="relative my-5">
              <svg
                viewBox="0 0 420 250"
                fill="none"
                className="h-auto w-full"
                role="img"
                aria-label={diagramLabels.header}
              >
                {/* Reference Latitude / Longitude Grid */}
                <line x1="12" y1="64" x2="408" y2="64" stroke="#002B5B" strokeOpacity="0.08" strokeDasharray="3 4" />
                <line x1="12" y1="132" x2="408" y2="132" stroke="#002B5B" strokeOpacity="0.08" strokeDasharray="3 4" />
                <line x1="12" y1="196" x2="408" y2="196" stroke="#002B5B" strokeOpacity="0.08" strokeDasharray="3 4" />
                <line x1="210" y1="12" x2="210" y2="238" stroke="#002B5B" strokeOpacity="0.07" strokeDasharray="3 4" />

                {/* Minimal World Continental Silhouettes */}
                {/* Americas (Left) */}
                <path d="M22 48 L72 42 L86 78 L66 106 L74 134 L94 166 L76 218 L56 196 L48 144 L28 100 Z" fill="#EAF2FF" stroke="#0057FF" strokeOpacity="0.35" strokeWidth="1.2" />
                {/* Europe (Center-Top) */}
                <path d="M162 42 L222 36 L236 66 L196 76 L160 70 Z" fill="#EAF2FF" stroke="#0057FF" strokeOpacity="0.4" strokeWidth="1.2" />
                {/* Asia & Middle East (Right) */}
                <path d="M238 40 L358 46 L396 86 L372 132 L322 142 L274 126 L248 92 Z" fill="#EAF2FF" stroke="#0057FF" strokeOpacity="0.4" strokeWidth="1.2" />
                {/* Africa (Center-Bottom — Highlighted in Warm Gold/Amber) */}
                <path d="M174 106 L232 104 L256 132 L240 198 L212 224 L192 192 L182 152 L162 134 Z" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.6" />

                {/* Global Blue Routes from Turkey (226, 84) */}
                <path d="M226 84 Q 150 40 66 86" stroke="#0057FF" strokeWidth="1.9" strokeLinecap="round" />
                <path d="M226 84 Q 204 56 184 54" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
                <path d="M226 84 Q 294 60 356 96" stroke="#0057FF" strokeWidth="1.9" strokeDasharray="5 4" strokeLinecap="round" />

                {/* Priority Africa Amber-Gold Routes from Turkey */}
                <path d="M226 84 Q 200 120 188 142" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M226 84 Q 246 144 218 206" stroke="#D97706" strokeWidth="2.2" strokeDasharray="5 4" strokeLinecap="round" />

                {/* Origin Node: TURKEY */}
                <circle cx="226" cy="84" r="11" fill="#0057FF" fillOpacity="0.18" />
                <circle cx="226" cy="84" r="5.5" fill="#0057FF" stroke="#FFFFFF" strokeWidth="2" />
                <rect x="236" y="14" width="102" height="30" rx="4" fill="#002B5B" />
                <text x="245" y="27" fill="#FFFFFF" fontFamily='"Space Grotesk", Arial, sans-serif' fontWeight="700" fontSize="9.5" letterSpacing="1.1">
                  {diagramLabels.origin}
                </text>
                <text x="245" y="38" fill="#38BDF8" fontFamily="Inter, Arial, sans-serif" fontWeight="500" fontSize="7.6">
                  {diagramLabels.originSub}
                </text>

                {/* Regional Destination Pins & Labels */}
                <circle cx="66" cy="86" r="4.5" fill="#0057FF" stroke="#FFFFFF" strokeWidth="1.8" />
                <text x="18" y="34" fill="#002B5B" fontFamily='"Space Grotesk", Arial, sans-serif' fontWeight="700" fontSize="9.5">
                  {diagramLabels.americas}
                </text>

                <circle cx="184" cy="54" r="4.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.8" />
                <text x="148" y="30" fill="#002B5B" fontFamily='"Space Grotesk", Arial, sans-serif' fontWeight="700" fontSize="9.5">
                  {diagramLabels.europe}
                </text>

                <circle cx="356" cy="96" r="4.5" fill="#0057FF" stroke="#FFFFFF" strokeWidth="1.8" />
                <text x="294" y="158" fill="#002B5B" fontFamily='"Space Grotesk", Arial, sans-serif' fontWeight="700" fontSize="9.5">
                  {diagramLabels.asia}
                </text>

                <circle cx="188" cy="142" r="4.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.8" />
                <circle cx="218" cy="206" r="4.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.8" />
                <text x="152" y="242" fill="#B45309" fontFamily='"Space Grotesk", Arial, sans-serif' fontWeight="700" fontSize="9.8">
                  {diagramLabels.africa}
                </text>
              </svg>
            </div>

            {/* 5 Clear Multimodal Capability Pills */}
            <div className="mb-6 grid grid-cols-3 gap-2 border-y border-oval-navy/10 py-3.5 sm:grid-cols-5">
              {diagramLabels.modes.map((modeLabel, i) => {
                const Icon = modeIcons[i];
                return (
                  <div
                    key={modeLabel}
                    className="flex items-center gap-1 text-[10.5px] font-semibold text-oval-navy"
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 text-oval-royal" />
                    <span className="truncate">{modeLabel}</span>
                  </div>
                );
              })}
            </div>

            <blockquote className="border-l-2 border-oval-royal pl-5 font-display text-base font-semibold leading-snug text-oval-navy sm:text-lg">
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
