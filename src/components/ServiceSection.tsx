import React, { Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Check, Layers, Eye, MoveHorizontal, Box, Truck, Warehouse, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useWebGLSupport } from '../hooks/useWebGLSupport';
import { useDeviceTier } from '../hooks/useDeviceTier';
import { useInViewRender } from '../hooks/useInViewRender';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { ScrubbedTextReveal } from './ScrubbedTextReveal';
import { AirApproachVisual } from './AirApproachVisual';
import { ContainerEquipmentVisualizer } from './ContainerEquipmentVisualizer';

gsap.registerPlugin(ScrollTrigger);

const OceanWakeScene = React.lazy(() =>
  import('../three/scenes/OceanWakeScene').then((m) => ({ default: m.OceanWakeScene }))
);

interface ServiceSectionProps {
  onSelectServiceForQuote: (serviceName: string) => void;
}

type ServiceId = 'air' | 'ocean' | 'road' | 'container' | 'warehousing';

interface SingleServiceBlockProps {
  id: ServiceId;
  code: string;
  category: string;
  headline: string;
  description: string;
  features: string[];
  interactiveHint: string;
  learnMoreLabel: string;
  reversed?: boolean;
  onLearnMore: () => void;
}

const SingleServiceBlock: React.FC<SingleServiceBlockProps> = ({
  id,
  code,
  category,
  headline,
  description,
  features,
  interactiveHint,
  learnMoreLabel,
  reversed = false,
  onLearnMore,
}) => {
  const { t, language } = useLanguage();
  const webglSupported = useWebGLSupport();
  const { dpr } = useDeviceTier();
  const reducedMotion = usePrefersReducedMotion();

  const blockRef = useRef<HTMLDivElement>(null);
  const { isVisible, hasMounted } = useInViewRender(blockRef, '300px 0px');

  const [cutawayPct, setCutawayPct] = useState(76);
  const [selectedRoadMode, setSelectedRoadMode] = useState<'ftl' | 'ltl' | 'intermodal'>('ftl');
  const [selectedContainerId, setSelectedContainerId] = useState<
    '20dc' | '40dc' | '40hc' | 'special'
  >('40hc');

  const airApproachRef = useRef(0.22);
  const pointerRef = useRef({ x: 0, y: 0 });
  const stageTiltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (id !== 'air' || reducedMotion || !blockRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: blockRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          airApproachRef.current = self.progress;
        },
      });
    }, blockRef);
    return () => ctx.revert();
  }, [id, reducedMotion]);

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || id === 'warehousing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerRef.current.x = nx * 2;
    pointerRef.current.y = ny * 2;
    if (stageTiltRef.current) {
      stageTiltRef.current.style.transform = `rotateX(${(-ny * 3.5).toFixed(2)}deg) rotateY(${(nx * 4.5).toFixed(2)}deg)`;
    }
  };

  const handleStageLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
    if (stageTiltRef.current) {
      stageTiltRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
  };

  const activeContainerUnit =
    t.services.containerSpecs.units.find((u) => u.id === selectedContainerId) ??
    t.services.containerSpecs.units[2];

  const roadModes =
    language === 'tr'
      ? [
          {
            id: 'ftl' as const,
            code: 'FTL',
            title: 'Komple TIR',
            spec: '13.60 m · 33 Euro Palet · ~24 t',
            note: 'Fabrika kapısından doğrudan tam araç ihracat ve uluslararası karayolu taşımacılığı.',
          },
          {
            id: 'ltl' as const,
            code: 'LTL',
            title: 'Parsiyel / Grupaj',
            spec: 'Esnek Palet · Planlı Çıkış',
            note: 'Kısmi ticari yükler için konsolide araç paylaşımı ve maliyet avantajlı sevk akışı.',
          },
          {
            id: 'intermodal' as const,
            code: 'PORT',
            title: 'Liman & İntermodal',
            spec: 'Liman · Havalimanı · Depo',
            note: 'Türkiye ihracat limanları, hava kargo terminalleri ve depolar arası senkron kara bağlantısı.',
          },
        ]
      : language === 'fr'
        ? [
            {
              id: 'ftl' as const,
              code: 'FTL',
              title: 'Camion Complet',
              spec: '13,60 m · 33 Palettes · ~24 t',
              note: 'Transport routier dédié en semi-remorque complète directement depuis votre site.',
            },
            {
              id: 'ltl' as const,
              code: 'LTL',
              title: 'Groupage Partiel',
              spec: 'Palettes Flexibles · Départs Réguliers',
              note: 'Consolidation optimisée pour expéditions partielles avec suivi transparent.',
            },
            {
              id: 'intermodal' as const,
              code: 'PORT',
              title: 'Intermodal & Portuaire',
              spec: 'Port · Aéroport · Entrepôt',
              note: 'Liaison terrestre fluide entre usines turques, ports maritimes et terminaux aériens.',
            },
          ]
        : [
            {
              id: 'ftl' as const,
              code: 'FTL',
              title: 'Full Truckload',
              spec: '13.60 m · 33 Euro Pallets · ~24 t',
              note: 'Dedicated full semi-trailer overland transport directly from factory gate to border or port.',
            },
            {
              id: 'ltl' as const,
              code: 'LTL',
              title: 'Part-Load / Groupage',
              spec: 'Flexible Pallets · Scheduled Departures',
              note: 'Cost-efficient consolidated trucking for partial commercial shipments with predictable schedules.',
            },
            {
              id: 'intermodal' as const,
              code: 'PORT',
              title: 'Port & Intermodal Link',
              spec: 'Port · Airport · Warehouse',
              note: 'Synchronized overland drayage linking Turkish factories with seaports, airports, and export hubs.',
            },
          ];

  const activeRoadMode = roadModes.find((m) => m.id === selectedRoadMode) ?? roadModes[0];

  const warehouseZones =
    language === 'tr'
      ? [
          { code: 'Z01', label: 'Mal Kabul & Kontrol' },
          { code: 'Z02', label: 'Paletli Raf & Stok' },
          { code: 'Z03', label: 'İhracat Konsolidasyonu' },
          { code: 'Z04', label: 'Yükleme & Sevkiyat' },
        ]
      : language === 'fr'
        ? [
            { code: 'Z01', label: 'Réception & Contrôle' },
            { code: 'Z02', label: 'Rayonnage & Stockage' },
            { code: 'Z03', label: 'Consolidation Export' },
            { code: 'Z04', label: 'Chargement & Départ' },
          ]
        : [
            { code: 'Z01', label: 'Inbound Receiving' },
            { code: 'Z02', label: 'Palletized Racking' },
            { code: 'Z03', label: 'Export Consolidation' },
            { code: 'Z04', label: 'Dispatch & Loading' },
          ];

  // =========================================================================
  // UNIFIED BRIGHT ARCHITECTURAL WHITE EDITORIAL BLOCKS (ALL 4 SERVICES)
  // =========================================================================
  return (
    <div
      ref={blockRef}
      id={`service-${id}`}
      className="relative grid grid-cols-1 items-center gap-12 border-t border-oval-navy/12 py-20 lg:grid-cols-12 lg:gap-16 lg:py-28"
    >
      <span
        className="pointer-events-none absolute -top-[9px] left-0 font-mono text-xs text-oval-royal/60 select-none"
        aria-hidden="true"
      >
        +
      </span>
      <span
        className="pointer-events-none absolute -top-[9px] right-0 font-mono text-xs text-oval-royal/60 select-none"
        aria-hidden="true"
      >
        +
      </span>

      {/* Editorial Copy Column */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className={`lg:col-span-5 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-bold tracking-wider text-oval-royal">
            {code}
          </span>
          <span className="h-[1px] w-10 bg-oval-navy/20" />
          <span className="font-mono text-[10px] font-medium tracking-[0.18em] text-oval-muted uppercase">
            {category}
          </span>
        </div>

        <h3 className="mt-5 font-display text-3xl font-bold leading-[1.15] tracking-[-0.03em] text-oval-navy sm:text-4xl lg:text-[2.85rem]">
          {headline}
        </h3>

        <p className="mt-5 text-base leading-relaxed text-oval-muted">{description}</p>

        <ul className="mt-8 space-y-3 border-y border-oval-navy/10 py-6">
          {features.map((feat) => (
            <li key={feat} className="flex items-center gap-3 text-sm font-medium text-oval-navy">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-oval-ice text-oval-royal">
                <Check className="h-3 w-3 stroke-[2.8]" />
              </span>
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onLearnMore}
            data-cursor="VIEW"
            className="focus-ring group inline-flex items-center gap-3 rounded-full bg-oval-navy px-7 py-3.5 text-xs font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-oval-royal"
          >
            <span>{learnMoreLabel}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>

          {id === 'warehousing' && (
            <button
              type="button"
              onClick={() => setCutawayPct((p) => (p > 50 ? 0 : 100))}
              className="focus-ring inline-flex items-center gap-2 rounded-full border border-oval-royal/30 bg-oval-ice/70 px-5 py-3.5 font-mono text-[11px] font-semibold tracking-wider text-oval-royal uppercase transition-colors hover:bg-oval-royal hover:text-white"
            >
              {cutawayPct > 50 ? <Layers className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>
                {cutawayPct > 50 ? t.services.cutawayExterior : t.services.cutawayInterior}
              </span>
            </button>
          )}
        </div>
      </motion.div>

      {/* Interactive Visual Stage */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className={`relative lg:col-span-7 ${reversed ? 'lg:order-1' : 'lg:order-2'}`}
        style={{ perspective: '1200px' }}
      >
        <div
          ref={stageTiltRef}
          onMouseMove={handleStageMove}
          onMouseLeave={handleStageLeave}
          data-cursor={id === 'warehousing' ? 'DRAG' : 'EXPLORE'}
          className={`group relative w-full overflow-hidden border border-oval-navy/12 bg-white shadow-[0_24px_65px_rgba(0,43,91,0.07)] transition-transform duration-300 ease-out ${
            id === 'warehousing' || id === 'container' || id === 'road'
              ? 'flex flex-col'
              : 'h-[360px] sm:h-[440px] lg:h-[510px]'
          }`}
        >
          {/* 01 — AIR FREIGHT: FLY-TOWARD-CAMERA APPROACH + 3D CLOUD TUNNEL */}
          {id === 'air' && (
            <AirApproachVisual
              approachProgressRef={airApproachRef}
              dpr={dpr}
              isVisible={isVisible}
              webglSupported={webglSupported && hasMounted}
              reducedMotion={reducedMotion}
              pointerRef={pointerRef}
              showTelemetry
            />
          )}

          {/* 02 — OCEAN FREIGHT: SEAMLESS AERIAL OCEAN + TOP-DOWN VESSEL */}
          {id === 'ocean' && (
            <div className="relative h-full w-full overflow-hidden bg-[#072640]">
              <img
                src="/images/ocean-vessel-topdown.jpg"
                alt={category}
                className="h-full w-full scale-105 object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110 group-hover:-translate-y-2"
                loading="lazy"
              />
              {webglSupported && hasMounted && (
                <div className="pointer-events-none absolute inset-0 z-[2]">
                  <CanvasErrorBoundary scene="ocean">
                    <Suspense fallback={null}>
                      <OceanWakeScene
                        dpr={dpr}
                        isVisible={isVisible}
                        reducedMotion={reducedMotion}
                        shipCenterX={0}
                      />
                    </Suspense>
                  </CanvasErrorBoundary>
                </div>
              )}
              <div className="pointer-events-none absolute right-5 top-5 z-10 border border-white/20 bg-[#04182B]/80 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-wider text-oval-sky backdrop-blur-md">
                MARITIME CORRIDOR · FCL / LCL
              </div>
            </div>
          )}

          {/* 03 — ROAD FREIGHT: PHOTOREALISTIC 3D HIGHWAY FREIGHT + INTERACTIVE FTL / LTL / PORT STRIP */}
          {id === 'road' && (
            <div className="flex h-full flex-col justify-between bg-white">
              <div className="relative h-[300px] w-full overflow-hidden bg-[#EFF5FC] sm:h-[360px] lg:h-[390px]">
                <img
                  src="/images/road-freight.jpg?v=2"
                  alt={category}
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute left-5 top-5 z-10 flex items-center gap-2 border border-oval-navy/12 bg-white/95 px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider text-oval-navy shadow-sm backdrop-blur-md">
                  <Truck className="h-3.5 w-3.5 text-oval-royal" />
                  <span>OVERLAND CORRIDOR · FTL / LTL</span>
                </div>
                <div className="pointer-events-none absolute right-5 top-5 z-10 border border-oval-royal/20 bg-oval-ice/95 px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider text-oval-royal backdrop-blur-md">
                  {activeRoadMode.spec}
                </div>
              </div>

              <div className="border-t border-oval-navy/10 bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-oval-royal" />
                    <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-oval-navy uppercase">
                      {activeRoadMode.title}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5" role="tablist">
                    {roadModes.map((mode) => {
                      const active = mode.id === selectedRoadMode;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedRoadMode(mode.id)}
                          className={`focus-ring rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold transition-colors ${
                            active
                              ? 'border-oval-royal bg-oval-royal text-white shadow-sm'
                              : 'border-oval-navy/15 bg-white text-oval-navy hover:border-oval-royal/50 hover:text-oval-royal'
                          }`}
                        >
                          {mode.code}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 divide-y divide-oval-navy/10 border border-oval-navy/10 bg-[#F8FBFF] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  {roadModes.map((mode) => {
                    const active = mode.id === selectedRoadMode;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setSelectedRoadMode(mode.id)}
                        className={`p-3 text-left transition-colors sm:p-3.5 ${
                          active ? 'bg-oval-ice/75' : 'hover:bg-white'
                        }`}
                      >
                        <p className="font-mono text-[9px] font-bold tracking-wider text-oval-royal uppercase">
                          {mode.code}
                        </p>
                        <p className="mt-1 font-display text-xs font-bold text-oval-navy sm:text-sm">
                          {mode.title}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-3.5 text-xs leading-relaxed text-oval-navy/85">
                  {activeRoadMode.note}
                </p>
              </div>
            </div>
          )}

          {/* 03 — CONTAINER SERVICES: INTERACTIVE MORPHING ISO CONTAINER VISUALIZER (WHITE THEME) */}
          {id === 'container' && (
            <div className="flex h-full flex-col justify-between bg-white">
              <ContainerEquipmentVisualizer unitId={selectedContainerId} />

              <div className="border-t border-oval-navy/10 bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Box className="h-4 w-4 text-oval-royal" />
                    <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-oval-navy uppercase">
                      {activeContainerUnit.name}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5" role="tablist">
                    {t.services.containerSpecs.units.map((unit) => {
                      const active = unit.id === selectedContainerId;
                      return (
                        <button
                          key={unit.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedContainerId(unit.id)}
                          className={`focus-ring rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold transition-colors ${
                            active
                              ? 'border-oval-royal bg-oval-royal text-white shadow-sm'
                              : 'border-oval-navy/15 bg-white text-oval-navy hover:border-oval-royal/50 hover:text-oval-royal'
                          }`}
                        >
                          {unit.code}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 divide-y divide-oval-navy/10 border border-oval-navy/10 bg-[#F8FBFF] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="p-3 sm:p-3.5">
                    <p className="font-mono text-[9px] font-semibold tracking-wider text-oval-muted uppercase">
                      {t.services.containerSpecs.internalLabel}
                    </p>
                    <p className="mt-1 font-display text-xs font-bold text-oval-navy sm:text-sm">
                      {activeContainerUnit.internalDims}
                    </p>
                  </div>
                  <div className="p-3 sm:p-3.5">
                    <p className="font-mono text-[9px] font-semibold tracking-wider text-oval-muted uppercase">
                      {t.services.containerSpecs.volumeLabel}
                    </p>
                    <p className="mt-1 font-display text-xs font-bold text-oval-royal sm:text-sm">
                      {activeContainerUnit.volume}
                    </p>
                  </div>
                  <div className="p-3 sm:p-3.5">
                    <p className="font-mono text-[9px] font-semibold tracking-wider text-oval-muted uppercase">
                      {t.services.containerSpecs.payloadLabel}
                    </p>
                    <p className="mt-1 font-display text-xs font-bold text-oval-navy sm:text-sm">
                      {activeContainerUnit.maxPayload}
                    </p>
                  </div>
                </div>

                <p className="mt-3.5 text-xs leading-relaxed text-oval-navy/85">
                  {activeContainerUnit.useCase}
                </p>
                <p className="mt-1.5 font-mono text-[10px] text-oval-muted">
                  {t.services.containerSpecs.standardNote}
                </p>
              </div>
            </div>
          )}

          {/* 04 — WAREHOUSING: BRIGHT ARCHITECTURAL CUTAWAY + INTERIOR ZONE STRIP */}
          {id === 'warehousing' && (
            <>
              <div className="relative h-[320px] w-full select-none bg-white editorial-grid sm:h-[390px] lg:h-[430px]">
                <img
                  src="/images/warehouse-exterior.jpg"
                  alt={category}
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain p-4"
                  loading="lazy"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ clipPath: `inset(0% ${100 - cutawayPct}% 0% 0%)` }}
                >
                  <img
                    src="/images/warehouse-cutaway.jpg"
                    alt=""
                    className="h-full w-full object-contain p-4"
                    loading="lazy"
                  />
                </div>

                <div
                  className="pointer-events-none absolute inset-y-0 z-10 w-[2px] bg-oval-royal shadow-[0_0_16px_rgba(0,87,255,0.65)]"
                  style={{ left: `${cutawayPct}%` }}
                >
                  <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-oval-royal bg-white text-oval-royal shadow-lg">
                    <MoveHorizontal className="h-4 w-4" />
                  </div>
                </div>

                <input
                  type="range"
                  min={0}
                  max={100}
                  value={cutawayPct}
                  onChange={(e) => setCutawayPct(Number(e.target.value))}
                  aria-label={t.services.cutawayInterior}
                  className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
                />

                <div className="pointer-events-none absolute left-5 top-5 z-10 flex items-center gap-2 border border-oval-navy/12 bg-white/95 px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider text-oval-navy">
                  <Warehouse className="h-3.5 w-3.5 text-oval-royal" />
                  <span>WAREHOUSE FLOORPLAN</span>
                </div>

                <div className="pointer-events-none absolute right-5 top-5 z-10 border border-oval-royal/20 bg-oval-ice/90 px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider text-oval-royal">
                  CUTAWAY {cutawayPct}%
                </div>
              </div>

              {/* Interior Storage Zone Strip — Clearly Differentiates Indoor Warehousing */}
              <div className="grid grid-cols-2 divide-x divide-y divide-oval-navy/10 border-t border-oval-navy/10 bg-[#F8FBFF] sm:grid-cols-4 sm:divide-y-0">
                {warehouseZones.map((zone) => (
                  <div key={zone.code} className="px-4 py-3.5">
                    <span className="font-mono text-[10px] font-bold text-oval-royal">
                      {zone.code}
                    </span>
                    <p className="mt-0.5 text-xs font-semibold text-oval-navy">{zone.label}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Bottom Caption Bar (Air & Ocean) */}
          {id !== 'warehousing' && id !== 'container' && id !== 'road' && (
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between border border-oval-navy/10 bg-white/90 px-4 py-2.5 backdrop-blur-md">
              <span className="font-mono text-[10px] font-medium tracking-[0.14em] text-oval-navy uppercase">
                {interactiveHint}
              </span>
              <span className="hidden font-mono text-[10px] font-bold text-oval-royal sm:inline">
                {t.services.interactiveBadge}
              </span>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export const ServiceSection: React.FC<ServiceSectionProps> = ({ onSelectServiceForQuote }) => {
  const { t } = useLanguage();
  const [selectedServiceId, setSelectedServiceId] = useState<ServiceId | null>(null);

  const activeService = t.services.items.find((s) => s.id === selectedServiceId) ?? null;

  const handleRequestQuote = (serviceValue: string) => {
    setSelectedServiceId(null);
    onSelectServiceForQuote(serviceValue);
    const quoteEl = document.getElementById('quote');
    if (quoteEl) {
      quoteEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative bg-white py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-end gap-8 pb-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs font-semibold tracking-[0.22em] text-oval-royal uppercase">
              {t.services.eyebrow}
            </p>
            <ScrubbedTextReveal
              as="h2"
              id="services-heading"
              theme="light"
              className="mt-4 font-display text-4xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-5xl lg:text-[4.25rem]"
            >
              {t.services.headline}
            </ScrubbedTextReveal>
          </div>
          <div className="lg:col-span-4">
            <p className="text-base leading-relaxed text-oval-muted">{t.services.subtitle}</p>
          </div>
        </div>

        {/* 4 Visually Distinct Service Compositions: Air (Light), Ocean (Light/Sea), Container (Full-Width Dark Navy Band), Warehousing (Bright Architectural Cutaway) */}
        <div>
          {t.services.items.map((service, idx) => (
            <SingleServiceBlock
              key={service.id}
              id={service.id}
              code={service.code}
              category={service.category}
              headline={service.headline}
              description={service.description}
              features={service.features}
              interactiveHint={service.interactiveHint}
              learnMoreLabel={t.services.learnMore}
              reversed={idx % 2 === 1}
              onLearnMore={() => setSelectedServiceId(service.id)}
            />
          ))}
        </div>
      </div>

      {/* Functional Learn More Architectural Detail Modal */}
      <AnimatePresence>
        {activeService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedServiceId(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020A18]/70 p-4 backdrop-blur-md sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-oval-navy/15 bg-white p-8 shadow-2xl sm:p-10"
            >
              <div className="flex items-start justify-between gap-4 border-b border-oval-navy/10 pb-6">
                <div>
                  <span className="font-mono text-xs font-bold text-oval-royal">
                    {activeService.code}
                  </span>
                  <h3
                    id="service-modal-title"
                    className="mt-2 font-display text-2xl font-bold tracking-editorial text-oval-navy sm:text-3xl"
                  >
                    {activeService.category}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedServiceId(null)}
                  aria-label={t.services.modalClose}
                  className="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-oval-navy/15 text-oval-navy transition-colors hover:bg-oval-ice"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="mt-6 text-base leading-relaxed text-oval-muted">
                {activeService.detailOverview}
              </p>

              <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
                <div>
                  <h4 className="font-mono text-[11px] font-semibold tracking-[0.2em] text-oval-royal uppercase">
                    {t.services.modalCapabilitiesLabel}
                  </h4>
                  <ul className="mt-4 space-y-2.5">
                    {activeService.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm text-oval-navy">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-oval-royal" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-mono text-[11px] font-semibold tracking-[0.2em] text-oval-royal uppercase">
                    {t.services.modalFlowLabel}
                  </h4>
                  <ol className="mt-4 space-y-2.5">
                    {activeService.detailWorkflow.map((step, i) => (
                      <li key={step} className="flex items-start gap-2.5 text-sm text-oval-muted">
                        <span className="font-mono text-xs font-bold text-oval-royal">
                          0{i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-end gap-3 border-t border-oval-navy/10 pt-6">
                <button
                  type="button"
                  onClick={() => setSelectedServiceId(null)}
                  className="focus-ring rounded-full border border-oval-navy/20 px-6 py-3 text-xs font-semibold tracking-wider text-oval-navy uppercase transition-colors hover:bg-oval-ice"
                >
                  {t.footer.legalModal.close}
                </button>
                <button
                  type="button"
                  onClick={() => handleRequestQuote(activeService.quoteServiceValue)}
                  className="focus-ring inline-flex items-center gap-2 rounded-full bg-oval-royal px-7 py-3 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-oval-navy"
                >
                  <span>{t.services.requestServiceQuote}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
