import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * Configure your official WhatsApp Business phone number (digits only, with country code,
 * e.g. 905XXXXXXXXX) via `VITE_WHATSAPP_NUMBER` in `.env` before production deployment.
 */
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER?.replace(/[^\d]/g, '') || '';

const WhatsAppGlyph: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.87 11.87 0 0 0 5.76 1.47h.01c6.57 0 11.92-5.35 11.92-11.93a11.85 11.85 0 0 0-3.47-8.41ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.64-.24-.37a9.85 9.85 0 0 1-1.52-5.26c0-5.46 4.45-9.9 9.91-9.9a9.84 9.84 0 0 1 7.01 2.9 9.85 9.85 0 0 1 2.9 7.01c0 5.46-4.44 9.87-9.91 9.87Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.88 1.21 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
  </svg>
);

const ServiceMiniIcon: React.FC<{ id: 'container' | 'air' | 'warehousing' | 'general' }> = ({
  id,
}) => {
  if (id === 'container') {
    return (
      <svg width="26" height="26" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <polygon points="5,23 31,23 27,29 9,29" fill="#002B5B" />
        <rect x="10" y="16" width="7" height="7" fill="#0057FF" stroke="#FFFFFF" strokeWidth="1" />
        <rect x="17" y="16" width="7" height="7" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1" />
        <rect x="13" y="10" width="7" height="6" fill="#EAF2FF" stroke="#002B5B" strokeWidth="1" />
        <rect x="24" y="12" width="4.5" height="11" fill="#FFFFFF" stroke="#002B5B" strokeWidth="1.2" />
      </svg>
    );
  }
  if (id === 'air') {
    return (
      <svg width="26" height="26" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M29 9L17 15.5L10 13L7.5 15L13.5 19L12.5 26L15 27.5L19.5 21L27 22L28.5 19.5L22 17L29 9Z"
          fill="#0057FF"
          stroke="#002B5B"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M7 28L13 24" stroke="#38BDF8" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'warehousing') {
    return (
      <svg width="26" height="26" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <polygon points="18,6 31,13 18,20 5,13" fill="#EAF2FF" stroke="#002B5B" strokeWidth="1.3" />
        <polygon points="5,13 18,20 18,30 5,23" fill="#FFFFFF" stroke="#002B5B" strokeWidth="1.3" />
        <polygon points="31,13 18,20 18,30 31,23" fill="#0057FF" stroke="#002B5B" strokeWidth="1.3" />
        <rect x="9" y="19" width="4" height="5" fill="#38BDF8" />
      </svg>
    );
  }
  return <WhatsAppGlyph className="h-5 w-5 text-[#16A34A]" />;
};

export const WhatsAppWidget: React.FC = () => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  const buildWhatsAppHref = (prefill: string) => {
    const encoded = encodeURIComponent(prefill);
    if (WHATSAPP_NUMBER) {
      return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
    }
    return `https://api.whatsapp.com/send?text=${encoded}`;
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 right-4 z-[90] flex flex-col items-end sm:bottom-6 sm:right-6"
    >
      {/* Animated Service Selector Card */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label={t.whatsapp.title}
            className="mb-3 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-oval-navy/15 bg-white shadow-[0_24px_65px_rgba(2,10,24,0.28)]"
          >
            {/* OVAL GLOBAL Deep Navy Header with WhatsApp Brand Mark */}
            <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#020A18] to-[#002B5B] px-5 py-4 text-white">
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#22C55E] text-white shadow-[0_0_20px_rgba(34,197,94,0.45)]">
                  <WhatsAppGlyph className="h-5 w-5" />
                </span>
                <div className="leading-tight">
                  <p className="font-display text-sm font-bold tracking-wide text-white">
                    {t.whatsapp.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-blue-100/80">{t.whatsapp.subtitle}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.whatsapp.closeAria}
                className="focus-ring-dark flex h-8 w-8 items-center justify-center rounded-full text-blue-200/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Service Action List */}
            <div className="divide-y divide-oval-navy/8 p-2.5">
              {t.whatsapp.items.map((item) => (
                <a
                  key={item.id}
                  href={buildWhatsAppHref(item.prefill)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="focus-ring group flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-oval-ice/75"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-oval-navy/10 bg-[#F4F8FF] transition-transform duration-300 group-hover:scale-105">
                      <ServiceMiniIcon id={item.id} />
                    </span>
                    <span className="text-[13px] font-semibold text-oval-navy transition-colors group-hover:text-oval-royal">
                      {item.label}
                    </span>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-oval-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-oval-royal" />
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Theme-Matched WhatsApp Trigger Pill */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t.whatsapp.title}
        className="focus-ring group inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-[#16A34A] px-4 py-3 text-sm font-bold text-white shadow-[0_12px_32px_rgba(22,163,74,0.38)] transition-all duration-300 hover:scale-[1.03] hover:bg-[#15803D] sm:px-5 sm:py-3.5"
      >
        <span className="relative flex h-5 w-5 items-center justify-center">
          {!open && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/40" />
          )}
          <WhatsAppGlyph className="relative h-5 w-5" />
        </span>
        <span className="font-display tracking-wide">{t.whatsapp.buttonLabel}</span>
      </button>
    </div>
  );
};
