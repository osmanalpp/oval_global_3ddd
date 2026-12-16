import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface ScrubbedTextRevealProps {
  as?: 'h1' | 'h2' | 'h3' | 'p';
  theme?: 'light' | 'dark';
  className?: string;
  children: React.ReactNode;
  id?: string;
}

/**
 * Signature Awwwards gradient-sweep scrubbed text reveal:
 * As the headline enters the viewport, a luminous royal-blue leading band sweeps
 * across the typography, illuminating it from ghosted to razor-sharp contrast.
 */
export const ScrubbedTextReveal: React.FC<ScrubbedTextRevealProps> = ({
  as: Tag = 'h2',
  theme = 'light',
  className = '',
  children,
  id,
}) => {
  const elRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    if (reducedMotion) {
      el.style.setProperty('--reveal-progress', '100%');
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { '--reveal-progress': '0%' },
        {
          '--reveal-progress': '100%',
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            end: 'top 42%',
            scrub: true,
          },
        }
      );
    }, elRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <Tag
      ref={elRef as never}
      id={id}
      className={`${
        theme === 'dark' ? 'scrub-reveal-dark' : 'scrub-reveal-light'
      } ${className}`}
    >
      {children}
    </Tag>
  );
};
