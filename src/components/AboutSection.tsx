import React from 'react';
import { motion } from 'framer-motion';
import { Plane, Ship, Box, Warehouse } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { ScrubbedTextReveal } from './ScrubbedTextReveal';

export const AboutSection: React.FC = () => {
  const { t, language } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();

  const diagramLabels =
    language === 'tr'
      ? {
          header: 'TÜRKİYE → AFRİKA MULTİMODAL AKIŞ',
          origin: 'TÜRKİYE',
          originSub: 'İhracat & Konsolidasyon',
          north: 'Kuzey Afrika',
          west: 'Batı Afrika',
          east: 'Doğu Afrika',
          south: 'Güney Afrika',
          modes: ['Hava Kargo', 'Denizyolu', 'Konteyner', 'Depolama'],
        }
      : language === 'fr'
        ? {
            header: 'FLUX MULTIMODAL TURQUIE → AFRIQUE',
            origin: 'TURQUIE',
            originSub: 'Origine & Consolidation',
            north: 'Afrique du Nord',
            west: 'Afrique de l’Ouest',
            east: 'Afrique de l’Est',
            south: 'Afrique Australe',
            modes: ['Fret Aérien', 'Maritime', 'Conteneur', 'Entreposage'],
          }
        : {
            header: 'TURKEY → AFRICA MULTIMODAL FLOW',
            origin: 'TURKEY',
            originSub: 'Export & Consolidation',
            north: 'North Africa',
            west: 'West Africa',
            east: 'East Africa',
            south: 'Southern Africa',
            modes: ['Air Freight', 'Ocean', 'Container', 'Warehousing'],
          };

  const modeIcons = [Plane, Ship, Box, Warehouse];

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

          {/* Crystal-Clear Turkey → Africa Multimodal Route Blueprint Panel */}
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
              <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-oval-royal uppercase">
                {diagramLabels.header}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-oval-navy">
                <span className="h-2 w-2 rounded-full bg-oval-royal" />
                TR → AF
              </span>
            </div>

            {/* Clean Architectural Turkey-to-Africa Corridor Map */}
            <div className="relative my-5">
              <svg
                viewBox="0 0 420 265"
                fill="none"
                className="h-auto w-full"
                role="img"
                aria-label={diagramLabels.header}
              >
                {/* Subtle Coordinate Reference Lines */}
                <line x1="12" y1="68" x2="408" y2="68" stroke="#002B5B" strokeOpacity="0.08" strokeDasharray="3 4" />
                <line x1="12" y1="154" x2="408" y2="154" stroke="#002B5B" strokeOpacity="0.08" strokeDasharray="3 4" />
                <line x1="210" y1="10" x2="210" y2="255" stroke="#002B5B" strokeOpacity="0.07" strokeDasharray="3 4" />

                {/* Stylized Turkey Silhouette (Top Right Origin) */}
                <path
                  d="M236 30 L328 28 L342 40 L330 50 L276 52 L244 48 L228 40 Z"
                  fill="#002B5B"
                  fillOpacity="0.14"
                  stroke="#002B5B"
                  strokeWidth="1.5"
                />

                {/* Stylized Recognizable African Continent Silhouette */}
                <path
                  d="M118 88 L170 76 L218 82 L254 88 L272 114 L298 134 L288 156 L268 186 L252 222 L226 244 L204 242 L192 214 L182 178 L160 156 L124 152 L98 132 L98 106 Z"
                  fill="#EAF2FF"
                  stroke="#0057FF"
                  strokeWidth="1.6"
                />
                {/* Madagascar */}
                <path
                  d="M286 198 L295 202 L292 224 L283 220 Z"
                  fill="#EAF2FF"
                  stroke="#0057FF"
                  strokeWidth="1.2"
                />

                {/* Corridor 1: Turkey -> North Africa */}
                <path
                  d="M276 42 Q 204 42 132 96"
                  stroke="#0057FF"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                {/* Corridor 2: Turkey -> West Africa (Express Air Dashed) */}
                <path
                  d="M276 42 Q 192 86 146 142"
                  stroke="#38BDF8"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  strokeLinecap="round"
                />
                {/* Corridor 3: Turkey -> East Africa */}
                <path
                  d="M276 42 Q 306 96 270 158"
                  stroke="#0057FF"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                {/* Corridor 4: Turkey -> Southern Africa */}
                <path
                  d="M276 42 Q 344 138 228 232"
                  stroke="#38BDF8"
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                  strokeLinecap="round"
                />

                {/* Origin Node: TURKEY */}
                <circle cx="276" cy="42" r="11" fill="#0057FF" fillOpacity="0.18" />
                <circle cx="276" cy="42" r="5.5" fill="#0057FF" stroke="#FFFFFF" strokeWidth="2" />
                <rect x="292" y="16" width="114" height="32" rx="4" fill="#002B5B" />
                <text
                  x="301"
                  y="30"
                  fill="#FFFFFF"
                  fontFamily='"Space Grotesk", Arial, sans-serif'
                  fontWeight="700"
                  fontSize="10"
                  letterSpacing="1.2"
                >
                  {diagramLabels.origin}
                </text>
                <text
                  x="301"
                  y="41"
                  fill="#38BDF8"
                  fontFamily="Inter, Arial, sans-serif"
                  fontWeight="500"
                  fontSize="7.8"
                >
                  {diagramLabels.originSub}
                </text>

                {/* Destination Nodes across Africa */}
                {/* North Africa */}
                <circle cx="132" cy="96" r="4.5" fill="#0057FF" stroke="#FFFFFF" strokeWidth="1.8" />
                <text
                  x="22"
                  y="99"
                  fill="#002B5B"
                  fontFamily='"Space Grotesk", Arial, sans-serif'
                  fontWeight="700"
                  fontSize="10"
                >
                  {diagramLabels.north}
                </text>

                {/* West Africa */}
                <circle cx="146" cy="142" r="4.5" fill="#0057FF" stroke="#FFFFFF" strokeWidth="1.8" />
                <text
                  x="22"
                  y="148"
                  fill="#002B5B"
                  fontFamily='"Space Grotesk", Arial, sans-serif'
                  fontWeight="700"
                  fontSize="10"
                >
                  {diagramLabels.west}
                </text>

                {/* East Africa */}
                <circle cx="270" cy="158" r="4.5" fill="#0057FF" stroke="#FFFFFF" strokeWidth="1.8" />
                <text
                  x="286"
                  y="162"
                  fill="#002B5B"
                  fontFamily='"Space Grotesk", Arial, sans-serif'
                  fontWeight="700"
                  fontSize="10"
                >
                  {diagramLabels.east}
                </text>

                {/* Southern Africa */}
                <circle cx="228" cy="232" r="4.5" fill="#0057FF" stroke="#FFFFFF" strokeWidth="1.8" />
                <text
                  x="244"
                  y="236"
                  fill="#002B5B"
                  fontFamily='"Space Grotesk", Arial, sans-serif'
                  fontWeight="700"
                  fontSize="10"
                >
                  {diagramLabels.south}
                </text>
              </svg>
            </div>

            {/* 4 Clear Multimodal Capability Pills */}
            <div className="mb-6 grid grid-cols-2 gap-2 border-y border-oval-navy/10 py-3.5 sm:grid-cols-4">
              {diagramLabels.modes.map((modeLabel, i) => {
                const Icon = modeIcons[i];
                return (
                  <div
                    key={modeLabel}
                    className="flex items-center gap-1.5 text-[11px] font-semibold text-oval-navy"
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
