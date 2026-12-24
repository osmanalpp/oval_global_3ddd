import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, QrCode, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * Official OVAL GLOBAL LOJİSTİK dedicated department WhatsApp numbers:
 * - Container, Ocean, Warehousing, Road & General Support: 0533 367 14 47
 * - Air Cargo / Flight Freight: 0534 697 98 47
 */
export const WHATSAPP_CONTAINER_WAREHOUSE = '905333671447';
export const WHATSAPP_AIR_CARGO = '905346979847';

const WHATSAPP_DISPLAY_BY_SERVICE: Record<
  'container' | 'air' | 'road' | 'warehousing' | 'general',
  { number: string; display: string }
> = {
  container: { number: WHATSAPP_CONTAINER_WAREHOUSE, display: '0533 367 14 47' },
  air: { number: WHATSAPP_AIR_CARGO, display: '0534 697 98 47' },
  road: { number: WHATSAPP_CONTAINER_WAREHOUSE, display: '0533 367 14 47' },
  warehousing: { number: WHATSAPP_CONTAINER_WAREHOUSE, display: '0533 367 14 47' },
  general: { number: WHATSAPP_CONTAINER_WAREHOUSE, display: '0533 367 14 47' },
};

const WhatsAppGlyph: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.87 11.87 0 0 0 5.76 1.47h.01c6.57 0 11.92-5.35 11.92-11.93a11.85 11.85 0 0 0-3.47-8.41ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.64-.24-.37a9.85 9.85 0 0 1-1.52-5.26c0-5.46 4.45-9.9 9.91-9.9a9.84 9.84 0 0 1 7.01 2.9 9.85 9.85 0 0 1 2.9 7.01c0 5.46-4.44 9.87-9.91 9.87Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.88 1.21 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
  </svg>
);

const WeChatGlyph: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M8.69 3C4.44 3 1 5.91 1 9.5c0 2.03 1.1 3.84 2.82 5.03l-.71 2.12 2.46-1.23c.96.29 2.01.46 3.12.46.34 0 .68-.02 1.01-.06a5.4 5.4 0 0 1-.27-1.7c0-3.27 3.04-5.92 6.79-5.92.25 0 .5.01.74.04C16.29 5.21 12.83 3 8.69 3Zm-2.6 4.05a1.02 1.02 0 1 1 0 2.04 1.02 1.02 0 0 1 0-2.04Zm5.2 0a1.02 1.02 0 1 1 0 2.04 1.02 1.02 0 0 1 0-2.04ZM16.22 9.2c-3.3 0-5.97 2.2-5.97 4.92 0 2.71 2.67 4.91 5.97 4.91.85 0 1.66-.15 2.4-.41l2.06 1.03-.58-1.73c1.33-.95 2.18-2.3 2.18-3.8 0-2.72-2.76-4.92-6.06-4.92Zm-2.01 3.1a.84.84 0 1 1 0 1.68.84.84 0 0 1 0-1.68Zm4.02 0a.84.84 0 1 1 0 1.68.84.84 0 0 1 0-1.68Z" />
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
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [wechatOpen, setWechatOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const items = t.whatsapp.items;

  const wechatCopy =
    language === 'tr'
      ? {
          button: 'WeChat',
          title: 'WeChat ile Bağlanın',
          subtitle: 'WeChat uygulamanızla QR kodu okutun',
          hint: 'OVAL GLOBAL uluslararası operasyon ekibimizle doğrudan WeChat üzerinden iletişime geçin.',
          rowLabel: 'WeChat (QR Kod ile Bağlan)',
          close: 'Kapat',
        }
      : language === 'fr'
        ? {
            button: 'WeChat',
            title: 'Connexion WeChat',
            subtitle: 'Scannez le QR code avec WeChat',
            hint: 'Contactez directement notre équipe logistique internationale OVAL GLOBAL sur WeChat.',
            rowLabel: 'WeChat (Scanner le QR Code)',
            close: 'Fermer',
          }
        : {
            button: 'WeChat',
            title: 'Connect on WeChat',
            subtitle: 'Scan the QR code with your WeChat app',
            hint: 'Reach our OVAL GLOBAL international logistics desk directly via WeChat.',
            rowLabel: 'WeChat (Scan QR Code)',
            close: 'Close',
          };

  useEffect(() => {
    if (!open && !wechatOpen) {
      setActiveIndex(-1);
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setWechatOpen(false);
        return;
      }
      if (!open) return;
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
  }, [open, wechatOpen, items.length]);

  const buildWhatsAppHref = (
    serviceId: 'container' | 'air' | 'road' | 'warehousing' | 'general',
    prefill: string
  ) => {
    const encoded = encodeURIComponent(prefill);
    const num = WHATSAPP_DISPLAY_BY_SERVICE[serviceId].number;
    return `https://wa.me/${num}?text=${encoded}`;
  };

  return (
    <>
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
              className="mb-3.5 w-[346px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[20px] border border-slate-200/80 bg-white shadow-[0_24px_65px_rgba(3,18,32,0.30)] ring-1 ring-white/25 sm:w-[370px]"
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

              {/* Select Bar Options List with Dedicated Department Phone Lines */}
              <div className="space-y-1 bg-white px-3.5 py-3">
                {items.map((item, idx) => {
                  const isActive = activeIndex === idx;
                  const dept = WHATSAPP_DISPLAY_BY_SERVICE[item.id];
                  return (
                    <a
                      key={item.id}
                      ref={(el) => {
                        optionRefs.current[idx] = el;
                      }}
                      role="option"
                      aria-selected={isActive}
                      href={buildWhatsAppHref(item.id, item.prefill)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onMouseLeave={() => setActiveIndex(-1)}
                      onFocus={() => setActiveIndex(idx)}
                      onClick={() => setOpen(false)}
                      className={`group flex items-center justify-between gap-3 rounded-[14px] px-2.5 py-2 outline-none transition-all duration-200 ${
                        isActive ? 'bg-[#F2F7FF]' : 'bg-transparent hover:bg-[#F2F7FF]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[13px] border border-oval-navy/[0.07] bg-[#F5F7FB] shadow-[0_2px_8px_rgba(0,43,91,0.06)]">
                          <ServiceSelectIcon id={item.id} />
                        </span>
                        <div className="min-w-0">
                          <span
                            className={`block truncate text-[14px] font-bold tracking-[-0.01em] transition-colors ${
                              isActive
                                ? 'text-[#0057FF]'
                                : 'text-[#0A1D2E] group-hover:text-[#0057FF]'
                            }`}
                          >
                            {item.label}
                          </span>
                          <span className="mt-0.5 block font-mono text-[10.5px] font-medium text-oval-muted">
                            {dept.display}
                          </span>
                        </div>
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

                {/* WeChat QR Direct Row */}
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setWechatOpen(true);
                  }}
                  className="group flex w-full items-center justify-between gap-3 rounded-[14px] border-t border-oval-navy/10 px-2.5 pb-2 pt-3 text-left outline-none transition-all duration-200 hover:bg-[#F0FDF4]"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[13px] border border-[#07C160]/25 bg-[#ECFDF3] text-[#07C160] shadow-[0_2px_8px_rgba(7,193,96,0.12)]">
                      <WeChatGlyph className="h-6 w-6" />
                    </span>
                    <div className="min-w-0">
                      <span className="block truncate text-[14px] font-bold tracking-[-0.01em] text-[#0A1D2E] group-hover:text-[#07C160]">
                        {wechatCopy.rowLabel}
                      </span>
                      <span className="mt-0.5 block font-mono text-[10.5px] font-medium text-oval-muted">
                        OVAL GLOBAL · WeChat
                      </span>
                    </div>
                  </div>
                  <QrCode className="h-4 w-4 shrink-0 text-[#07C160]" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Floating Action Pill Row: WeChat QR + WhatsApp Business */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setWechatOpen(true);
            }}
            aria-label={wechatCopy.title}
            className="focus-ring inline-flex items-center gap-2 rounded-full border border-oval-navy/15 bg-white/95 px-4 py-3 text-[14px] font-bold tracking-[-0.01em] text-oval-navy shadow-[0_10px_28px_rgba(0,43,91,0.16)] backdrop-blur-md transition-all duration-200 hover:scale-[1.03] hover:border-[#07C160]/50 hover:text-[#07C160] active:scale-[0.98] sm:px-5 sm:py-3.5"
          >
            <WeChatGlyph className="h-[20px] w-[20px] shrink-0 text-[#07C160]" />
            <span className="font-display">{wechatCopy.button}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setWechatOpen(false);
              setOpen((v) => !v);
            }}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-label={open ? t.whatsapp.closeAria : t.whatsapp.title}
            className="focus-ring group inline-flex items-center gap-2.5 rounded-full bg-[#1BC550] px-5 py-3 text-[15px] font-bold tracking-[-0.01em] text-white shadow-[0_10px_28px_rgba(27,197,80,0.44)] transition-all duration-200 hover:scale-[1.03] hover:bg-[#17B247] active:scale-[0.98] sm:px-6 sm:py-3.5"
          >
            <WhatsAppGlyph className="h-[21px] w-[21px] shrink-0" />
            <span className="font-display">{t.whatsapp.buttonLabel}</span>
          </button>
        </div>
      </div>

      {/* Official WeChat QR Code Accessible Modal */}
      <AnimatePresence>
        {wechatOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWechatOpen(false)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#020A18]/75 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wechat-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm overflow-hidden rounded-[24px] border border-oval-navy/15 bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between bg-[#051824] px-6 py-4 text-white">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#07C160] text-white shadow-[0_0_16px_rgba(7,193,96,0.4)]">
                    <WeChatGlyph className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 id="wechat-modal-title" className="font-display text-base font-bold">
                      {wechatCopy.title}
                    </h3>
                    <p className="text-[11.5px] text-slate-300">{wechatCopy.subtitle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setWechatOpen(false)}
                  aria-label={wechatCopy.close}
                  className="focus-ring-dark flex h-8 w-8 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-col items-center p-6 text-center">
                <div className="overflow-hidden rounded-2xl border border-oval-navy/12 bg-white p-3 shadow-[0_12px_36px_rgba(0,43,91,0.08)]">
                  <img
                    src="/images/wechat-qr.jpg"
                    alt="OVAL GLOBAL LOJİSTİK WeChat QR Code"
                    className="h-60 w-60 object-contain"
                  />
                </div>
                <p className="mt-4 text-xs leading-relaxed text-oval-muted">{wechatCopy.hint}</p>
                <button
                  type="button"
                  onClick={() => setWechatOpen(false)}
                  className="focus-ring mt-5 rounded-full bg-oval-navy px-6 py-2.5 font-mono text-[11px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-oval-royal"
                >
                  {wechatCopy.close}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
