import React from 'react';
import { Plane, Ship, Warehouse, Globe2, Package } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface WebGLFallbackProps {
  scene: 'hero' | 'air' | 'ocean' | 'warehouse' | 'globe' | 'container' | 'journey';
  className?: string;
}

export const WebGLFallback: React.FC<WebGLFallbackProps> = ({ scene, className = '' }) => {
  const { t } = useLanguage();

  const Icon =
    scene === 'air' || scene === 'hero'
      ? Plane
      : scene === 'ocean'
        ? Ship
        : scene === 'warehouse'
          ? Warehouse
          : scene === 'globe'
            ? Globe2
            : Package;

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-oval-ice via-white to-blue-100/70 editorial-grid p-8 text-center ${className}`}
      role="img"
      aria-label={t.hero.webglFallbackTitle}
    >
      {/* Subtle Architectural Rings */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        viewBox="0 0 800 500"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="400" cy="250" r="180" stroke="#0057FF" strokeWidth="1" strokeDasharray="6 6" />
        <circle cx="400" cy="250" r="120" stroke="#002B5B" strokeWidth="1" strokeOpacity="0.25" />
        <path
          d="M80 340 Q 400 120 720 260"
          stroke="#0057FF"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
      </svg>

      <div className="relative z-10 flex flex-col items-center max-w-md">
        <div className="mb-4 flex h-16 w-16 items-center justify-center border border-oval-royal/20 bg-white text-oval-royal shadow-sm">
          <Icon className="h-7 w-7 stroke-[1.5]" />
        </div>
        <p className="font-display text-sm font-semibold tracking-eyebrow text-oval-navy uppercase">
          {t.hero.webglFallbackTitle}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-oval-muted">
          {t.hero.webglFallbackDesc}
        </p>
      </div>
    </div>
  );
};
