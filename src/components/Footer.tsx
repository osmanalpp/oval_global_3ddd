import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mail, MapPin, MessageCircle, Phone, QrCode, ArrowUpRight, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { ParticleWordmark } from './ParticleWordmark';
import { IataBadgeMark, TioBadgeMark } from './AccreditationMarks';
import {
  WHATSAPP_AIR_CARGO,
  WHATSAPP_CONTAINER_WAREHOUSE,
} from './WhatsAppWidget';

interface SocialLink {
  label: string;
  href: string;
}

const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  { label: 'Instagram', href: 'https://www.instagram.com/oval_global_lojistik/' },
];

const GOOGLE_MAPS_ADDRESS_URL =
  'https://www.google.com/maps/search/?api=1&query=Aksaray%2C%20%C4%B0nk%C4%B1lap%20Cd.%20No%3A%2024%2F1%2C%2034096%20Fatih%2F%C4%B0stanbul';

export const Footer: React.FC = () => {
  const { t, language } = useLanguage();
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [wechatOpen, setWechatOpen] = useState(false);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(DEFAULT_SOCIAL_LINKS);
  const [copyrightYear, setCopyrightYear] = useState<string>('2019');

  useEffect(() => {
    let active = true;
    fetch('/site-config.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((cfg) => {
        if (!active || !cfg) return;
        if (typeof cfg.copyrightYear === 'string' && cfg.copyrightYear.trim().length > 0) {
          setCopyrightYear(cfg.copyrightYear.trim());
        }
        if (Array.isArray(cfg.socialLinks)) {
          const valid = cfg.socialLinks.filter(
            (item: unknown): item is SocialLink =>
              Boolean(item) &&
              typeof (item as SocialLink).label === 'string' &&
              typeof (item as SocialLink).href === 'string' &&
              (item as SocialLink).label.trim().length > 0 &&
              (item as SocialLink).href.trim().length > 0
          );
          setSocialLinks(valid);
        }
      })
      .catch(() => {
        // Keep built-in defaults if site-config.json is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const marqueeItems =
    language === 'tr'
      ? [
          'KÜRESEL LOJİSTİK ÇÖZÜMLERİ',
          'ULUSLARARASI HAVA KARGO',
          'DENİZYOLU FCL & LCL',
          'KARAYOLU FTL & LTL',
          'KONTEYNER HİZMETLERİ',
          'İHRACAT DEPOLAMA',
          'AVRUPA · AFRİKA · ASYA · ORTA DOĞU · AMERİKA',
        ]
      : language === 'fr'
        ? [
            'SOLUTIONS LOGISTIQUES MONDIALES',
            'FRET AÉRIEN INTERNATIONAL',
            'MARITIME FCL & LCL',
            'TRANSPORT ROUTIER FTL & LTL',
            'SERVICES CONTENEURS ISO',
            'ENTREPOSAGE EXPORT',
            'EUROPE · AFRIQUE · ASIE · MOYEN-ORIENT · AMÉRIQUES',
          ]
        : [
            'WORLDWIDE LOGISTICS SOLUTIONS',
            'INTERNATIONAL AIR FREIGHT',
            'OCEAN FCL & LCL',
            'ROAD FREIGHT FTL & LTL',
            'CONTAINER SERVICES',
            'EXPORT WAREHOUSING',
            'EUROPE · AFRICA · ASIA · MIDDLE EAST · AMERICAS',
          ];

  return (
    <footer
      id="contact"
      className="relative overflow-hidden bg-[#020A18] text-white"
      aria-label="OVAL GLOBAL Footer"
    >
      {/* Continuous Editorial Marquee Strip */}
      <div className="overflow-hidden border-y border-white/10 bg-[#04122B] py-4">
        <div className="animate-oval-marquee flex w-max items-center gap-10 whitespace-nowrap">
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-10 font-mono text-xs font-semibold tracking-[0.22em] text-blue-100/70 uppercase"
            >
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-oval-royal" />
            </span>
          ))}
        </div>
      </div>

      {/* Subtle World Map & Global Route Pattern Backdrop */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
        viewBox="0 0 1440 540"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {[120, 240, 360, 480].map((y) => (
          <line key={y} x1="0" y1={y} x2="1440" y2={y} stroke="#38BDF8" strokeWidth="0.7" />
        ))}
        {[180, 360, 540, 720, 900, 1080, 1260].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="540" stroke="#38BDF8" strokeWidth="0.7" />
        ))}
        <path
          d="M160 220 Q 480 60 760 200 T 1310 180"
          stroke="#38BDF8"
          strokeWidth="1.8"
          strokeDasharray="6 6"
        />
        <path
          d="M220 340 Q 620 190 980 290 T 1360 360"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeDasharray="4 6"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 pb-8 pt-20 sm:px-10 lg:px-14 lg:pt-24">
        <div className="grid grid-cols-1 gap-12 border-b border-white/12 pb-16 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <a
              href="#home"
              className="focus-ring-dark inline-flex items-center rounded-xl bg-white px-4 py-2.5 shadow-md"
              aria-label="OVAL GLOBAL LOJİSTİK"
            >
              <img
                src="/images/oval-logo.jpg"
                alt="OVAL GLOBAL LOJİSTİK"
                className="h-11 w-auto object-contain"
              />
            </a>

            <p className="mt-6 max-w-sm text-sm leading-relaxed text-blue-100/70">
              {t.footer.intro}
            </p>

            {/* Official IATA & TİO Accreditation Trust Badges */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#certifications"
                className="focus-ring-dark inline-flex items-center gap-2.5 border border-white/15 bg-white/[0.04] px-3.5 py-2 transition-colors hover:border-oval-sky/60"
              >
                <IataBadgeMark tone="light" className="h-7 w-auto" />
                <span className="font-mono text-[10px] font-semibold tracking-wider text-blue-100 uppercase">
                  IATA Accredited
                </span>
              </a>
              <a
                href="#certifications"
                className="focus-ring-dark inline-flex items-center gap-2.5 border border-white/15 bg-white/[0.04] px-3.5 py-2 transition-colors hover:border-red-400/60"
              >
                <TioBadgeMark tone="light" className="h-7 w-auto" />
                <span className="font-mono text-[10px] font-semibold tracking-wider text-blue-100 uppercase">
                  TİO Belgesi
                </span>
              </a>
            </div>

            {socialLinks.length > 0 && (
              <div className="mt-8">
                <p className="font-mono text-[10px] font-semibold tracking-[0.22em] text-oval-sky uppercase">
                  {t.footer.followTitle}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {socialLinks.map((social) => {
                    const isExternal = /^https?:\/\//i.test(social.href);
                    return (
                      <a
                        key={`${social.label}-${social.href}`}
                        href={social.href}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        aria-label={social.label}
                        className="focus-ring-dark inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-blue-100 transition-colors hover:border-oval-sky hover:text-white"
                      >
                        <span>{social.label}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] font-semibold tracking-[0.2em] text-oval-sky uppercase">
              {t.footer.navigationTitle}
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-blue-100/75">
              <li>
                <a href="#home" className="focus-ring-dark hover-sweep inline-block hover:text-white">
                  {t.nav.home}
                </a>
              </li>
              <li>
                <a href="#about" className="focus-ring-dark hover-sweep inline-block hover:text-white">
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a href="#services" className="focus-ring-dark hover-sweep inline-block hover:text-white">
                  {t.nav.services}
                </a>
              </li>
              <li>
                <a href="#network" className="focus-ring-dark hover-sweep inline-block hover:text-white">
                  {t.nav.network}
                </a>
              </li>
              <li>
                <a href="#quote" className="focus-ring-dark hover-sweep inline-block hover:text-white">
                  {t.nav.getQuote}
                </a>
              </li>
            </ul>
          </div>

          {/* Service Links */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] font-semibold tracking-[0.2em] text-oval-sky uppercase">
              {t.footer.servicesTitle}
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-blue-100/75">
              <li>
                <a href="#service-air" className="focus-ring-dark hover-sweep inline-block hover:text-white">
                  {t.quote.serviceOptions.air}
                </a>
              </li>
              <li>
                <a href="#service-ocean" className="focus-ring-dark hover-sweep inline-block hover:text-white">
                  {t.quote.serviceOptions.ocean}
                </a>
              </li>
              <li>
                <a href="#service-road" className="focus-ring-dark hover-sweep inline-block hover:text-white">
                  {t.quote.serviceOptions.road}
                </a>
              </li>
              <li>
                <a href="#service-container" className="focus-ring-dark hover-sweep inline-block hover:text-white">
                  {t.quote.serviceOptions.container}
                </a>
              </li>
              <li>
                <a href="#service-warehousing" className="focus-ring-dark hover-sweep inline-block hover:text-white">
                  {t.quote.serviceOptions.warehousing}
                </a>
              </li>
              <li>
                <a href="#quote" className="focus-ring-dark hover-sweep inline-block hover:text-white">
                  {t.quote.serviceOptions.other}
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] font-semibold tracking-[0.2em] text-oval-sky uppercase">
              {t.footer.contactTitle}
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-blue-100/80">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-oval-sky" />
                <div>
                  <span className="block leading-relaxed text-white">
                    {t.footer.addressValue}
                  </span>
                  <a
                    href={GOOGLE_MAPS_ADDRESS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring-dark mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] font-semibold tracking-wider text-oval-sky transition-colors hover:text-white"
                  >
                    <span>{t.footer.openInMaps}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-oval-sky" />
                <a
                  href={`mailto:${t.footer.emailValue}`}
                  className="focus-ring-dark transition-colors hover:text-white"
                >
                  {t.footer.emailValue}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                <div>
                  <span className="block font-mono text-[10px] tracking-wider text-blue-200/60 uppercase">
                    {language === 'tr'
                      ? 'Konteyner & Depolama'
                      : language === 'fr'
                        ? 'Conteneurs & Entreposage'
                        : 'Container & Warehousing'}
                  </span>
                  <a
                    href={`https://wa.me/${WHATSAPP_CONTAINER_WAREHOUSE}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring-dark font-medium text-white transition-colors hover:text-[#22C55E]"
                  >
                    0533 367 14 47
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-oval-sky" />
                <div>
                  <span className="block font-mono text-[10px] tracking-wider text-blue-200/60 uppercase">
                    {language === 'tr'
                      ? 'Uçak Kargo'
                      : language === 'fr'
                        ? 'Fret Aérien'
                        : 'Air Cargo'}
                  </span>
                  <a
                    href={`https://wa.me/${WHATSAPP_AIR_CARGO}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring-dark font-medium text-white transition-colors hover:text-oval-sky"
                  >
                    0534 697 98 47
                  </a>
                </div>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setWechatOpen(true)}
                  className="focus-ring-dark inline-flex items-center gap-2 rounded-full border border-[#07C160]/40 bg-[#07C160]/10 px-4 py-2 font-mono text-[11px] font-semibold tracking-wider text-[#4ADE80] uppercase transition-colors hover:bg-[#07C160]/20 hover:text-white"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  <span>WeChat QR</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 font-mono text-[11px] tracking-wider text-blue-200/65 sm:flex-row sm:items-center">
          <p>{t.footer.copyright.replace('{year}', copyrightYear)}</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="focus-ring-dark hover-sweep transition-colors hover:text-white"
            >
              {t.footer.privacyPolicy}
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="focus-ring-dark hover-sweep transition-colors hover:text-white"
            >
              {t.footer.termsConditions}
            </button>
          </div>
        </div>

        {/* Full-Width Interactive Dot-Matrix Particle Wordmark (Awwwards Signature) */}
        <div className="mt-8 border-t border-white/10 pt-4">
          <ParticleWordmark text="OVAL GLOBAL" />
        </div>
      </div>

      {/* Privacy & Terms Accessible Modal */}
      <AnimatePresence>
        {legalModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLegalModal(null)}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-[#020A18]/80 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg border border-oval-navy/15 bg-white p-8 text-oval-navy shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-oval-navy/10 pb-4">
                <h3 id="legal-modal-title" className="font-display text-xl font-bold">
                  {legalModal === 'privacy'
                    ? t.footer.legalModal.privacyTitle
                    : t.footer.legalModal.termsTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  aria-label={t.footer.legalModal.close}
                  className="focus-ring flex h-9 w-9 items-center justify-center rounded-full border border-oval-navy/15 hover:bg-oval-ice"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-5 space-y-3 text-sm leading-relaxed text-oval-muted">
                {(legalModal === 'privacy'
                  ? t.footer.legalModal.privacyBody
                  : t.footer.legalModal.termsBody
                ).map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  className="focus-ring rounded-full bg-oval-navy px-6 py-2.5 font-mono text-xs font-semibold tracking-wider text-white uppercase hover:bg-oval-royal"
                >
                  {t.footer.legalModal.close}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* WeChat QR Code Modal (Footer Trigger) */}
      <AnimatePresence>
        {wechatOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWechatOpen(false)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#020A18]/80 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="WeChat QR"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl border border-oval-navy/15 bg-white p-6 text-center text-oval-navy shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-oval-navy/10 pb-3">
                <span className="font-display text-lg font-bold">OVAL GLOBAL — WeChat</span>
                <button
                  type="button"
                  onClick={() => setWechatOpen(false)}
                  aria-label={t.footer.legalModal.close}
                  className="focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-oval-navy/15 hover:bg-oval-ice"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-5 flex justify-center">
                <img
                  src="/images/wechat-qr.jpg"
                  alt="OVAL GLOBAL LOJİSTİK WeChat QR Code"
                  className="h-60 w-60 rounded-xl border border-oval-navy/10 p-2 object-contain"
                />
              </div>
              <p className="mt-3 text-xs text-oval-muted">
                {language === 'tr'
                  ? 'WeChat uygulamanızdan QR kodu taratarak bizimle iletişime geçebilirsiniz.'
                  : language === 'fr'
                    ? 'Scannez ce QR code avec WeChat pour nous contacter directement.'
                    : 'Scan this QR code with WeChat to connect with OVAL GLOBAL.'}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
};
