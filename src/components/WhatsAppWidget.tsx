import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER?.replace(/[^\d]/g, '') || '';

const WhatsAppGlyph: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.87 11.87 0 0 0 5.76 1.47h.01c6.57 0 11.92-5.35 11.92-11.93a11.85 11.85 0 0 0-3.47-8.41ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.64-.24-.37a9.85 9.85 0 0 1-1.52-5.26c0-5.46 4.45-9.9 9.91-9.9a9.84 9.84 0 0 1 7.01 2.9 9.85 9.85 0 0 1 2.9 7.01c0 5.46-4.44 9.87-9.91 9.87Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.88 1.21 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
  </svg>
);

const SERVICE_ICON_ASSETS: Record<
  'container' | 'air' | 'road' | 'warehousing' | 'general',
  { src: string; scaleClass: string }
> = {
  container: { src: '/images/wa-icon-container.jpg', scaleClass: 'scale-[1.22]' },
  air: { src: '/images/wa-icon-air.jpg', scaleClass: 'scale-[1.18]' },
  road: { src: '/images/wa-icon-road.jpg?v=2', scaleClass: 'scale-[1.18]' },
  warehousing: { src: '/images/wa-icon-warehouse.jpg', scaleClass: 'scale-[1.22]' },
  general: { src: '/images/wa-icon-support.jpg', scaleClass: 'scale-[1.12]' },
};

/**
 * Photorealistic Cinema 4D / Octane miniature 3D studio icon matching the
 * OVAL GLOBAL visual identity.
 */
const ServiceSelectIcon: React.FC<{
  id: 'container' | 'air' | 'road' | 'warehousing' | 'general';
}> = ({ id }) => {
  const asset = SERVICE_ICON_ASSETS[id];
  return (
    <img
      src={asset.src}
      alt=""
      aria-hidden="true"
      width={56}
      height={56}
      loading="eager"
      decoding="async"
      className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.28] ${asset.scaleClass}`}
    />
  );
};

export const WhatsAppWidget: React.FC = () => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const items = t.whatsapp.items;

  useEffect(() => {
    if (!open) {
      setActiveIndex(-1);
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = prev < items.length - 1 ? prev + 1 : 0;
          optionRefs.current[next]?.focus();
          return next;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = prev > 0 ? prev - 1 : items.length - 1;
          optionRefs.current[next]?.focus();
          return next;
        });
      }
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
  }, [open, items.length]);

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
      {/* Sleek WhatsApp Business Select Bar Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="listbox"
            aria-label={t.whatsapp.title}
            className="mb-3.5 w-[336px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[20px] border border-slate-200/80 bg-white shadow-[0_24px_65px_rgba(3,18,32,0.30)] ring-1 ring-white/25 sm:w-[356px]"
          >
            {/* Dark Charcoal-Navy Business Header */}
            <div className="flex items-center gap-3.5 bg-[#051824] px-5 py-4 text-white">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1BC550] text-white shadow-[0_0_18px_rgba(27,197,80,0.38)]">
                <WhatsAppGlyph className="h-[22px] w-[22px]" />
              </span>
              <div className="min-w-0 leading-snug">
                <p className="font-display text-[15px] font-bold tracking-[-0.01em] text-white">
                  {t.whatsapp.title}
                </p>
                <p className="mt-0.5 text-[12.5px] font-normal text-[#A3B6C6]">
                  {t.whatsapp.subtitle}
                </p>
              </div>
            </div>

            {/* Select Bar Options List */}
            <div className="bg-white px-3.5 py-3 space-y-1">
              {items.map((item, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <a
                    key={item.id}
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    role="option"
                    aria-selected={isActive}
                    href={buildWhatsAppHref(item.prefill)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseLeave={() => setActiveIndex(-1)}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => setOpen(false)}
                    className={`group flex items-center justify-between gap-3 rounded-[14px] px-2.5 py-2.5 outline-none transition-all duration-200 ${
                      isActive
                        ? 'bg-[#F2F7FF]'
                        : 'bg-transparent hover:bg-[#F2F7FF]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[13px] border border-oval-navy/[0.07] bg-[#F5F7FB] shadow-[0_2px_8px_rgba(0,43,91,0.06)]">
                        <ServiceSelectIcon id={item.id} />
                      </span>
                      <span
                        className={`truncate text-[14.5px] font-bold tracking-[-0.01em] transition-colors ${
                          isActive
                            ? 'text-[#0057FF]'
                            : 'text-[#0A1D2E] group-hover:text-[#0057FF]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    <ArrowUpRight
                      className={`h-4 w-4 shrink-0 transition-all duration-200 ${
                        isActive
                          ? 'translate-x-0.5 -translate-y-0.5 text-[#0057FF]'
                          : 'text-[#90A4B7] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0057FF]'
                      }`}
                    />
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vibrant Floating WhatsApp Pill Trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={open ? t.whatsapp.closeAria : t.whatsapp.title}
        className="focus-ring group inline-flex items-center gap-2.5 rounded-full bg-[#1BC550] px-5 py-3 text-[15px] font-bold tracking-[-0.01em] text-white shadow-[0_10px_28px_rgba(27,197,80,0.44)] transition-all duration-200 hover:scale-[1.03] hover:bg-[#17B247] active:scale-[0.98] sm:px-6 sm:py-3.5"
      >
        <WhatsAppGlyph className="h-[21px] w-[21px] shrink-0" />
        <span className="font-display">{t.whatsapp.buttonLabel}</span>
      </button>
    </div>
  );
};
