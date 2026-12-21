import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plane, Ship, Truck, Box, Warehouse, Layers } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export type MultimodalFocusMode = 'all' | 'air' | 'ocean' | 'road' | 'container' | 'warehousing';

interface QuoteMultimodalShowcaseProps {
  focusMode: MultimodalFocusMode;
  onSelectMode: (mode: MultimodalFocusMode) => void;
}

const CAMERA_CAMERA_STYLES: Record<
  MultimodalFocusMode,
  { scale: number; origin: string }
> = {
  all: { scale: 1.02, origin: '50% 50%' },
  air: { scale: 1.88, origin: '72% 22%' },
  ocean: { scale: 1.85, origin: '33% 71%' },
  road: { scale: 1.9, origin: '47% 46%' },
  container: { scale: 1.92, origin: '58% 57%' },
  warehousing: { scale: 1.95, origin: '34% 35%' },
};

/**
 * Interactive photorealistic 3D Multimodal Logistics Hub showcase for the Quote section.
 * Displays the Cinema 4D architectural scale-model hub (Aircraft + Container Ship +
 * STS/RTG Cranes & ISO Containers + Modern Warehouse) with live animated route pulses,
 * clickable zone beacons, subtle 3D mouse parallax, and smooth camera zoom/pan per service.
 */
export const QuoteMultimodalShowcase: React.FC<QuoteMultimodalShowcaseProps> = ({
  focusMode,
  onSelectMode,
}) => {
  const { language } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const labels =
    language === 'tr'
      ? {
          badge: '3B MULTİMODAL LOJİSTİK ÜSSÜ',
          sub: 'Uçak · Gemi · Karayolu · Konteyner · Depo — Yakınlaştırmak için bölge seçin',
          modes: [
            { id: 'all' as const, label: 'Tümü', icon: Layers },
            { id: 'air' as const, label: 'Hava', icon: Plane },
            { id: 'ocean' as const, label: 'Deniz', icon: Ship },
            { id: 'road' as const, label: 'Karayolu', icon: Truck },
            { id: 'container' as const, label: 'Konteyner', icon: Box },
            { id: 'warehousing' as const, label: 'Depo', icon: Warehouse },
          ],
          zoneCaptions: {
            all: 'Hava · Deniz · Karayolu · Konteyner · Depolama Tek Üste',
            air: 'Hava Kargo Pisti & Kargo Uçağı Operasyonu',
            ocean: 'Konteyner Gemisi & Derin Su Liman Hattı',
            road: 'FTL / LTL Karayolu Bağlantısı & Liman Aktarma Koridoru',
            container: 'STS/RTG Vinçler & ISO Konteyner Sahası',
            warehousing: 'Modern İhracat Deposu & Yükleme Rampaları',
          },
        }
      : language === 'fr'
        ? {
            badge: 'HUB LOGISTIQUE MULTIMODAL 3D',
            sub: 'Avion · Navire · Routier · Conteneurs · Entrepôt — Cliquez pour zoomer',
            modes: [
              { id: 'all' as const, label: 'Tout', icon: Layers },
              { id: 'air' as const, label: 'Aérien', icon: Plane },
              { id: 'ocean' as const, label: 'Maritime', icon: Ship },
              { id: 'road' as const, label: 'Routier', icon: Truck },
              { id: 'container' as const, label: 'Conteneur', icon: Box },
              { id: 'warehousing' as const, label: 'Entrepôt', icon: Warehouse },
            ],
            zoneCaptions: {
              all: 'Aérien · Maritime · Routier · Conteneurs · Entreposage Intégrés',
              air: 'Piste Fret Aérien & Avion-Cargo',
              ocean: 'Porte-Conteneurs & Voie Maritime',
              road: 'Liaison Routière FTL / LTL & Traction Portuaire',
              container: 'Portiques STS/RTG & Parc à Conteneurs ISO',
              warehousing: 'Entrepôt Export Moderne & Quais de Chargement',
            },
          }
        : {
            badge: '3D MULTIMODAL LOGISTICS HUB',
            sub: 'Aircraft · Vessel · Road · Container Terminal · Warehouse — Select a zone to focus',
            modes: [
              { id: 'all' as const, label: 'All', icon: Layers },
              { id: 'air' as const, label: 'Air', icon: Plane },
              { id: 'ocean' as const, label: 'Ocean', icon: Ship },
              { id: 'road' as const, label: 'Road', icon: Truck },
              { id: 'container' as const, label: 'Container', icon: Box },
              { id: 'warehousing' as const, label: 'Warehouse', icon: Warehouse },
            ],
            zoneCaptions: {
              all: 'Air · Ocean · Road · Containers · Warehousing Unified',
              air: 'Air Cargo Runway & Freighter Operations',
              ocean: 'Container Vessel & Deep-Water Quay',
              road: 'FTL / LTL Road Freight & Port-to-Door Transfer Corridor',
              container: 'STS/RTG Cranes & ISO Container Yard',
              warehousing: 'Modern Export Warehouse & Loading Docks',
            },
          };

  const hotspots: {
    id: Exclude<MultimodalFocusMode, 'all'>;
    x: string;
    y: string;
    label: string;
  }[] = [
    { id: 'air', x: '72%', y: '23%', label: labels.modes[1].label },
    { id: 'ocean', x: '34%', y: '70%', label: labels.modes[2].label },
    { id: 'road', x: '47%', y: '46%', label: labels.modes[3].label },
    { id: 'container', x: '59%', y: '57%', label: labels.modes[4].label },
    { id: 'warehousing', x: '35%', y: '35%', label: labels.modes[5].label },
  ];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || focusMode !== 'all') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 4.5, ry: nx * 5.5 });
  };

  const cam = CAMERA_CAMERA_STYLES[focusMode];

  return (
    <div className="mt-10 border border-oval-navy/12 bg-white shadow-[0_20px_55px_rgba(0,43,91,0.06)]">
      {/* Photorealistic 3D Isometric Multimodal Hub Stage */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        data-cursor="EXPLORE"
        className="relative h-80 w-full overflow-hidden bg-white sm:h-[360px]"
        style={{ perspective: '1100px' }}
      >
        <div
          className="h-full w-full transition-transform duration-500 ease-out"
          style={{
            transform:
              focusMode === 'all'
                ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                : 'none',
          }}
        >
          <motion.div
            animate={{ scale: cam.scale }}
            transition={{ duration: reducedMotion ? 0 : 0.75, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: cam.origin }}
            className="relative h-full w-full will-change-transform"
          >
            <img
              src="/images/multimodal-hub-3d.jpg"
              alt={labels.badge}
              className="h-full w-full object-cover object-center"
              loading="lazy"
            />

            {/* Animated Connecting Route Energy Lines Across the Hub (only in overview) */}
            {focusMode === 'all' && (
              <svg
                viewBox="0 0 800 600"
                fill="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {/* Warehouse -> Container Yard -> Ship multimodal transfer arc */}
                <path
                  d="M280 212 Q 390 270 472 342 Q 385 390 272 418"
                  stroke="#0057FF"
                  strokeWidth="2.2"
                  strokeDasharray="6 6"
                  strokeOpacity="0.6"
                />
                {/* Container Yard -> Runway / Air Cargo link */}
                <path
                  d="M472 342 Q 545 245 576 138"
                  stroke="#38BDF8"
                  strokeWidth="2.2"
                  strokeDasharray="6 6"
                  strokeOpacity="0.7"
                />
              </svg>
            )}

            {/* Interactive Pulsing Zone Pins */}
            {hotspots.map((pin) => {
              const isSelected = focusMode === pin.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => onSelectMode(isSelected ? 'all' : pin.id)}
                  aria-label={pin.label}
                  style={{ left: pin.x, top: pin.y }}
                  className="focus-ring group absolute z-10 -translate-x-1/2 -translate-y-1/2"
                >
                  <span className="relative flex items-center gap-1.5">
                    <span className="relative flex h-4 w-4 items-center justify-center">
                      {!reducedMotion && (
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-oval-royal/60" />
                      )}
                      <span
                        className={`relative h-3 w-3 rounded-full border-2 border-white shadow-md transition-colors ${
                          isSelected ? 'bg-oval-sky' : 'bg-oval-royal group-hover:bg-oval-navy'
                        }`}
                      />
                    </span>
                    {focusMode === 'all' && (
                      <span className="hidden rounded-full border border-oval-navy/15 bg-white/95 px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-oval-navy uppercase shadow-sm backdrop-blur-sm transition-colors group-hover:bg-oval-royal group-hover:text-white sm:inline-block">
                        {pin.label}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </motion.div>
        </div>

        {/* Top Crisp Status Pill */}
        <div className="pointer-events-none absolute left-4 top-4 z-20 flex items-center gap-2 border border-oval-navy/12 bg-white/95 px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider text-oval-navy shadow-sm backdrop-blur-md">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-oval-royal" />
          <span>{labels.badge}</span>
        </div>

        {/* Bottom Focused Zone Caption */}
        <div className="pointer-events-none absolute bottom-3 left-4 right-4 z-20 flex items-center justify-between border border-oval-navy/10 bg-white/95 px-3.5 py-2 font-mono text-[10px] font-semibold text-oval-navy shadow-sm backdrop-blur-md">
          <span className="truncate">{labels.zoneCaptions[focusMode]}</span>
          {focusMode !== 'all' && (
            <span className="ml-2 shrink-0 text-oval-royal uppercase">ZOOM 2×</span>
          )}
        </div>
      </div>

      {/* Interactive Mode Switcher Rail (Synced with Service Dropdown) */}
      <div className="border-t border-oval-navy/10 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={labels.badge}>
          {labels.modes.map((m) => {
            const Icon = m.icon;
            const active = focusMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMode(m.id)}
                aria-pressed={active}
                className={`focus-ring inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider uppercase transition-colors ${
                  active
                    ? 'border-oval-royal bg-oval-royal text-white shadow-sm'
                    : 'border-oval-navy/15 bg-white text-oval-navy hover:border-oval-royal/50 hover:text-oval-royal'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-[11px] text-oval-muted">{labels.sub}</p>
      </div>
    </div>
  );
};
