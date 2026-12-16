import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../i18n/LanguageContext';
import { IataBadgeMark, TioBadgeMark } from './AccreditationMarks';

interface LoadingScreenProps {
  onComplete?: () => void;
}

/**
 * Bespoke OVAL GLOBAL LOJİSTİK Logo-Choreographed Preloader:
 * - Mirrors the exact elements of the official logo (globe orbit -> flying aircraft sweep -> maritime & land)
 * - Unveils the official OVAL GLOBAL LOJİSTİK brand logo via a silky left-to-right sweep
 * - Highlights IATA Accredited Agent & TİO Belgesi credentials before lifting cleanly into the Hero
 */
export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const { t } = useLanguage();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let frame = 0;
    let start: number | null = null;
    const duration = 1200;

    const tick = (now: number) => {
      if (start === null) start = now;
      const elapsed = Math.max(0, now - start);
      const raw = Math.min(1, elapsed / duration);
      // Smooth ease-out curve for crisp telemetry feel (strictly 0..100)
      const eased = 1 - Math.pow(1 - raw, 2.4);
      const pct = Math.max(0, Math.min(100, Math.round(eased * 100)));
      setProgress(pct);

      if (raw < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          setVisible(false);
          onComplete?.();
        }, 260);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{
            clipPath: 'inset(0% 0% 100% 0%)',
            transition: { duration: 0.72, ease: [0.77, 0, 0.175, 1] },
          }}
          className="fixed inset-0 z-[130] flex flex-col justify-between bg-white px-6 py-7 text-oval-navy editorial-grid sm:px-14 sm:py-10"
          role="status"
          aria-live="polite"
        >
          {/* Top Architectural Telemetry Strip */}
          <div className="flex items-center justify-between border-b border-oval-navy/10 pb-4 font-mono text-[10px] tracking-[0.22em] text-oval-muted uppercase sm:text-[11px]">
            <span className="font-semibold text-oval-navy">OVAL GLOBAL LOJİSTİK</span>
            <span className="hidden sm:inline">TURKEY → AFRICA & WORLDWIDE</span>
            <span className="font-semibold text-oval-royal">IATA · TİO</span>
          </div>

          {/* Center Official Logo Reveal + Synchronized Sweeping Aircraft Arc */}
          <div className="my-auto flex flex-col items-center justify-center px-2">
            <div className="relative w-full max-w-[460px] sm:max-w-[540px]">
              {/* Sweeping Royal Blue Flight Vector & Mini Aircraft Flying Across the Logo */}
              <svg
                viewBox="0 0 540 90"
                fill="none"
                className="pointer-events-none mx-auto mb-2 h-11 w-full overflow-visible sm:h-14"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="oval-flight-arc" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#002B5B" stopOpacity="0.15" />
                    <stop offset="55%" stopColor="#0057FF" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>
                {/* Sweeping Globe-to-Sky Curve */}
                <path
                  d="M 42 74 Q 250 12 488 32"
                  stroke="url(#oval-flight-arc)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="480"
                  strokeDashoffset={480 - (progress / 100) * 480}
                />
                {/* Flying Aircraft Following Progress */}
                <g
                  transform={`translate(${42 + (progress / 100) * 442}, ${
                    74 - Math.sin((progress / 100) * Math.PI * 0.85) * 48 - (progress / 100) * 28
                  }) rotate(${-18 + (progress / 100) * 22})`}
                >
                  <path
                    d="M14 0L2 4.5L-5 3L-7 5L-1 7.5L-2 13L0 14L4.5 9L11.5 9.5L13 7.5L7.5 6L14 0Z"
                    fill="#0057FF"
                  />
                </g>
              </svg>

              {/* Official OVAL GLOBAL LOJİSTİK Logo with Smooth Left-to-Right Curtain Reveal */}
              <div className="relative overflow-hidden py-1">
                <div
                  className="will-change-[clip-path,transform]"
                  style={{
                    clipPath: `inset(0% ${Math.max(0, 100 - progress * 1.18)}% 0% 0%)`,
                    transform: `scale(${0.96 + (progress / 100) * 0.04})`,
                  }}
                >
                  <img
                    src="/images/oval-logo.jpg"
                    alt="OVAL GLOBAL LOJİSTİK — Worldwide Logistics Solutions"
                    className="mx-auto w-full max-w-[440px] object-contain mix-blend-multiply sm:max-w-[500px]"
                  />
                </div>
              </div>

              {/* Subtle Accredited Badges Strip Underneath */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: progress > 40 ? 1 : 0, y: progress > 40 ? 0 : 10 }}
                transition={{ duration: 0.45 }}
                className="mt-5 flex flex-wrap items-center justify-center gap-4 sm:gap-6"
              >
                <div className="flex items-center gap-2 border border-oval-navy/12 bg-white/90 px-3.5 py-1.5 shadow-sm">
                  <IataBadgeMark className="h-7 w-auto" />
                  <span className="font-mono text-[10px] font-bold tracking-wider text-oval-navy uppercase">
                    IATA Accredited Agent
                  </span>
                </div>
                <div className="flex items-center gap-2 border border-red-200 bg-white/90 px-3.5 py-1.5 shadow-sm">
                  <TioBadgeMark className="h-7 w-auto" />
                  <span className="font-mono text-[10px] font-bold tracking-wider text-oval-navy uppercase">
                    TİO Yetki Belgesi
                  </span>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Bottom Hairline Progress Rail */}
          <div className="space-y-2.5">
            <div className="flex items-end justify-between font-mono text-[11px]">
              <span className="tracking-[0.18em] text-oval-muted uppercase">
                {t.loading.sublabel}
              </span>
              <span className="font-display text-3xl font-bold tracking-tight text-oval-navy sm:text-4xl">
                {progress}
                <span className="text-oval-royal">%</span>
              </span>
            </div>
            <div className="h-[2.5px] w-full overflow-hidden bg-oval-ice">
              <div
                className="h-full bg-gradient-to-r from-oval-navy via-oval-royal to-oval-sky"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
