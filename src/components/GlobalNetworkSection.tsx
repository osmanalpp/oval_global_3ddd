import React, { Suspense, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Compass, Plane, Ship, Layers } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useWebGLSupport } from '../hooks/useWebGLSupport';
import { useDeviceTier } from '../hooks/useDeviceTier';
import { useInViewRender } from '../hooks/useInViewRender';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { SceneLighting } from '../three/components/SceneLighting';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { WebGLFallback } from './WebGLFallback';
import { ScrubbedTextReveal } from './ScrubbedTextReveal';

const GlobalNetworkGlobe = React.lazy(() =>
  import('../three/models/GlobalNetworkGlobe').then((m) => ({ default: m.GlobalNetworkGlobe }))
);

const AFRICA_IDS = new Set([
  'north-africa',
  'west-africa',
  'east-africa',
  'southern-africa',
]);

export const GlobalNetworkSection: React.FC = () => {
  const { t, language } = useLanguage();
  const webglSupported = useWebGLSupport();
  const { tier, dpr } = useDeviceTier();
  const reducedMotion = usePrefersReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const { isVisible, hasMounted } = useInViewRender(sectionRef, '260px 0px');

  const [selectedHubId, setSelectedHubId] = useState<string>('turkey-med');
  const [corridorFilter, setCorridorFilter] = useState<'all' | 'air' | 'ocean'>('all');

  const selectedHub =
    t.network.hubs.find((h) => h.id === selectedHubId) ?? t.network.hubs[0];

  return (
    <section
      id="network"
      ref={sectionRef}
      aria-labelledby="network-heading"
      className="relative overflow-hidden bg-[#020A18] py-28 text-white editorial-grid-dark lg:py-36"
    >
      {/* Dramatic Cobalt-Royal Atmospheric Top Aura (United Carriers-style dark contrast) */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[960px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-oval-royal/25 blur-[130px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-14">
        {/* Top Header + Corridor Filter Pills */}
        <div className="grid grid-cols-1 items-end gap-8 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold tracking-[0.22em] text-oval-sky uppercase">
              {t.network.eyebrow}
            </p>
            <ScrubbedTextReveal
              as="h2"
              id="network-heading"
              theme="dark"
              className="mt-4 font-display text-4xl font-bold leading-[1.0] tracking-[-0.04em] sm:text-5xl lg:text-[4rem]"
            >
              {t.network.headline}
            </ScrubbedTextReveal>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-blue-100/75">
              {t.network.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 lg:col-span-5 lg:justify-end">
            {(
              [
                { id: 'all', label: t.network.corridorFilterAll, icon: Layers },
                { id: 'air', label: t.network.corridorFilterAir, icon: Plane },
                { id: 'ocean', label: t.network.corridorFilterOcean, icon: Ship },
              ] as const
            ).map((btn) => {
              const Icon = btn.icon;
              const active = corridorFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setCorridorFilter(btn.id)}
                  className={`focus-ring-dark inline-flex items-center gap-2 rounded-full border px-5 py-2.5 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase transition-all ${
                    active
                      ? 'border-oval-sky bg-oval-royal text-white shadow-[0_0_24px_rgba(0,87,255,0.45)]'
                      : 'border-white/15 bg-white/[0.04] text-blue-100/80 hover:border-oval-sky/60 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{btn.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 15,500-Dot 3D Globe + Swiss Telemetry Corridor Panel */}
        <div className="grid grid-cols-1 items-stretch border border-white/12 lg:grid-cols-12">
          {/* Interactive 3D Dotted Atmospheric Globe Stage */}
          <div
            data-cursor="DRAG"
            className="relative min-h-[420px] overflow-hidden bg-gradient-to-b from-[#041129] to-[#020A18] sm:min-h-[500px] lg:col-span-7 lg:min-h-[580px] lg:border-r lg:border-white/12"
          >
            {webglSupported && hasMounted ? (
              <CanvasErrorBoundary scene="globe">
                <Suspense fallback={<div className="h-full w-full bg-[#020A18]" />}>
                  <Canvas
                    dpr={dpr}
                    frameloop={isVisible ? 'always' : 'never'}
                    camera={{ position: [0, 0.2, 6.7], fov: 42 }}
                    gl={{ antialias: true, alpha: true }}
                  >
                    <SceneLighting variant="globe" />
                    <GlobalNetworkGlobe
                      hubs={t.network.hubs}
                      selectedHubId={selectedHubId}
                      onSelectHub={setSelectedHubId}
                      corridorFilter={corridorFilter}
                      reducedMotion={reducedMotion}
                      interactive
                      showLabels={false}
                      radius={tier === 'mobile' ? 1.85 : 2.08}
                    />
                  </Canvas>
                </Suspense>
              </CanvasErrorBoundary>
            ) : (
              <WebGLFallback scene="globe" />
            )}

            {/* Crisp Top-Left Selected Corridor Telemetry Pill + Global/Africa Color Legend */}
            {selectedHub && (
              <div className="pointer-events-none absolute left-5 top-5 z-10 flex flex-wrap items-center gap-2">
                <div className="border border-oval-sky/40 bg-[#020A18]/85 px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-wider text-white uppercase backdrop-blur-md">
                  <span
                    className={`mr-2 inline-block h-1.5 w-1.5 rounded-full ${
                      AFRICA_IDS.has(selectedHub.id) ? 'bg-amber-400' : 'bg-oval-sky'
                    }`}
                  />
                  {selectedHub.name}
                </div>
              </div>
            )}

            {/* Dual-Color Route Legend (Global Blue vs Priority Africa Gold) */}
            <div className="pointer-events-none absolute right-5 top-5 z-10 hidden flex-col gap-1.5 border border-white/12 bg-[#020A18]/80 px-3.5 py-2.5 font-mono text-[10px] text-blue-100/90 backdrop-blur-md sm:flex">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-oval-sky shadow-[0_0_8px_#38BDF8]" />
                <span>
                  {language === 'tr'
                    ? 'Küresel Hatlar'
                    : language === 'fr'
                      ? 'Routes Mondiales'
                      : 'Global Corridors'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_#F59E0B]" />
                <span className="text-amber-300">
                  {language === 'tr'
                    ? 'Afrika Transfer Hatları'
                    : language === 'fr'
                      ? 'Corridors Prioritaires Afrique'
                      : 'Priority Africa Routes'}
                </span>
              </div>
            </div>

            <div className="pointer-events-none absolute bottom-5 left-5 right-5 flex items-center justify-between border border-white/12 bg-[#020A18]/80 px-4 py-2.5 backdrop-blur-md">
              <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-blue-100/90 uppercase">
                <Compass className="h-3.5 w-3.5 text-oval-sky" />
                <span>{t.network.interactionHint}</span>
              </span>
            </div>
          </div>

          {/* Right Panel: Selected Illustrative Corridor Details + Hub Selector */}
          <div className="flex flex-col justify-between bg-white/[0.02] p-7 lg:col-span-5 lg:p-10">
            {selectedHub && (
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-oval-sky/35 bg-oval-royal/20 px-3.5 py-1 font-mono text-[10px] font-semibold tracking-[0.18em] text-oval-sky uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-oval-sky" />
                    {t.network.corridorBadge}
                  </span>
                  <span className="font-mono text-xs text-blue-200/65">
                    {Math.abs(selectedHub.lat).toFixed(1)}°{selectedHub.lat >= 0 ? 'N' : 'S'} ·{' '}
                    {Math.abs(selectedHub.lon).toFixed(1)}°{selectedHub.lon >= 0 ? 'E' : 'W'}
                  </span>
                </div>

                <p className="mt-6 font-mono text-[11px] font-semibold tracking-[0.2em] text-oval-sky uppercase">
                  {selectedHub.region}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-editorial text-white sm:text-3xl">
                  {selectedHub.name}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-blue-100/75">
                  {selectedHub.summary}
                </p>

                <div className="mt-7">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-blue-200/60 uppercase">
                    {t.network.modesLabel}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedHub.modes.map((mode) => (
                      <span
                        key={mode}
                        className="border border-white/15 bg-white/[0.05] px-3.5 py-1.5 font-mono text-[11px] font-medium text-white"
                      >
                        {mode}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Quick Select Corridor Nodes */}
            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="mb-3 font-mono text-[10px] tracking-[0.14em] text-blue-200/60 uppercase">
                {t.network.selectHubPrompt}
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {t.network.hubs.map((hub) => {
                  const active = hub.id === selectedHubId;
                  const isAfrica = AFRICA_IDS.has(hub.id);
                  return (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() => setSelectedHubId(hub.id)}
                      className={`focus-ring-dark flex items-center justify-between border px-3.5 py-2.5 text-left text-xs font-medium transition-all ${
                        active
                          ? isAfrica
                            ? 'border-amber-400 bg-amber-500/20 text-white'
                            : 'border-oval-sky bg-oval-royal text-white'
                          : isAfrica
                            ? 'border-amber-400/25 bg-amber-500/[0.04] text-amber-100/90 hover:border-amber-400/70 hover:text-white'
                            : 'border-white/12 bg-white/[0.02] text-blue-100/80 hover:border-white/35 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{hub.name}</span>
                      <span
                        className={`ml-2 h-1.5 w-1.5 shrink-0 rounded-full ${
                          active
                            ? isAfrica
                              ? 'bg-amber-300'
                              : 'bg-white'
                            : isAfrica
                              ? 'bg-amber-400'
                              : 'bg-oval-sky/70'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
