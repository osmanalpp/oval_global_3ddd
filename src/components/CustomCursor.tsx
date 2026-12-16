import React, { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

/**
 * Minimal architectural precision cursor inspired by Awwwards SOTD telemetry UIs.
 * Tracks pointer with smooth spring lag, expands & shows contextual labels
 * over elements tagged with `data-cursor="DRAG" | "VIEW" | "EXPLORE"`.
 */
export const CustomCursor: React.FC = () => {
  const reducedMotion = usePrefersReducedMotion();
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>('');
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    // Skip on coarse/touch pointers
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const current = { x: target.x, y: target.y };
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      setVisible(true);

      const el = (e.target as HTMLElement | null)?.closest('[data-cursor], a, button');
      if (el) {
        const customLabel = el.getAttribute('data-cursor') || '';
        setLabel(customLabel);
        setActive(true);
      } else {
        setLabel('');
        setActive(false);
      }
    };

    const onLeave = () => setVisible(false);
    const onScroll = () => {
      setLabel('');
      setActive(false);
    };

    const loop = () => {
      current.x += (target.x - current.x) * 0.16;
      current.y += (target.y - current.y) * 0.16;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
      }
      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-[150] hidden lg:block transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    >
      {/* Trailing Precision Ring */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 -ml-5 -mt-5 will-change-transform"
      >
        <div
          className={`flex items-center justify-center rounded-full border transition-all duration-300 ease-out ${
            label
              ? 'h-16 w-16 -ml-3 -mt-3 border-oval-royal bg-oval-royal/90 text-white backdrop-blur-sm'
              : active
                ? 'h-12 w-12 -ml-1 -mt-1 border-oval-royal/80 bg-oval-royal/10'
                : 'h-10 w-10 border-oval-navy/35 bg-transparent mix-blend-difference'
          }`}
        >
          {label && (
            <span className="font-mono text-[9px] font-bold tracking-[0.18em] uppercase">
              {label}
            </span>
          )}
        </div>
      </div>

      {/* Exact Center Dot */}
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 -ml-[2.5px] -mt-[2.5px] h-[5px] w-[5px] rounded-full bg-oval-royal transition-opacity duration-200 will-change-transform ${
          label ? 'opacity-0' : 'opacity-100'
        }`}
      />
    </div>
  );
};
