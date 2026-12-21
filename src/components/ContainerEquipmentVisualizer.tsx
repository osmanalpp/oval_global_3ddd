import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Snowflake, ArrowUpDown, Maximize2, Package } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export type ContainerUnitId = '20dc' | '40dc' | '40hc' | 'special';

interface ContainerEquipmentVisualizerProps {
  unitId: ContainerUnitId;
}

interface UnitVisualConfig {
  image: string;
  imageClass: string;
  lengthPct: number;
  heightPct: number;
  lengthLabel: string;
  heightLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const VISUAL_MAP: Record<ContainerUnitId, UnitVisualConfig> = {
  '20dc': {
    image: '/images/container-20dc.jpg?v=2',
    imageClass: 'object-contain scale-[0.86]',
    lengthPct: 50,
    heightPct: 86,
    lengthLabel: '5.90 m',
    heightLabel: '2.39 m',
    icon: Package,
  },
  '40dc': {
    image: '/images/container-40dc.jpg?v=2',
    imageClass: 'object-cover scale-[1.02]',
    lengthPct: 100,
    heightPct: 86,
    lengthLabel: '12.03 m',
    heightLabel: '2.39 m',
    icon: Maximize2,
  },
  '40hc': {
    image: '/images/container-40hc.jpg?v=2',
    imageClass: 'object-cover scale-[1.02]',
    lengthPct: 100,
    heightPct: 100,
    lengthLabel: '12.03 m',
    heightLabel: '2.69 m (+30 cm)',
    icon: ArrowUpDown,
  },
  special: {
    image: '/images/container-reefer.jpg?v=2',
    imageClass: 'object-cover scale-[1.02]',
    lengthPct: 100,
    heightPct: 94,
    lengthLabel: "20' & 40'",
    heightLabel: '-25°C / +25°C',
    icon: Snowflake,
  },
};

/**
 * Photorealistic Apple-studio 3D ISO container showcase.
 * Switches smoothly between four dedicated studio 3D renders (20' DC, 40' DC,
 * open-door loaded 40' High Cube, and white Reefer cooling unit) paired with
 * minimal animated length/height engineering bars so every difference is unmistakable.
 */
export const ContainerEquipmentVisualizer: React.FC<ContainerEquipmentVisualizerProps> = ({
  unitId,
}) => {
  const { language } = useLanguage();
  const cfg = VISUAL_MAP[unitId];
  const BadgeIcon = cfg.icon;

  const copy =
    language === 'tr'
      ? {
          lenTitle: 'UZUNLUK',
          heightTitle: unitId === 'special' ? 'SICAKLIK / MOD' : 'İÇ YÜKSEKLİK',
          badges: {
            '20dc': { title: 'KOMPAKT 20’ STANDART', sub: '~11 Euro Palet · Ağır Yük' },
            '40dc': { title: 'TAM BOY 40’ STANDART', sub: '~25 Euro Palet · 2× Uzunluk' },
            '40hc': { title: '+30 CM YÜKSEK TAVAN (HIGH CUBE)', sub: 'Açık Kapak · 3 Kat Palet Hacmi' },
            special: { title: 'SOĞUK ZİNCİR REEFER ÜNİTESİ', sub: 'Isı Kontrollü · Open Top · Flat Rack' },
          },
        }
      : language === 'fr'
        ? {
            lenTitle: 'LONGUEUR',
            heightTitle: unitId === 'special' ? 'TEMPÉRATURE / MODE' : 'HAUTEUR INT.',
            badges: {
              '20dc': { title: 'COMPACT 20’ STANDARD', sub: '~11 Palettes Euro · Charge Lourde' },
              '40dc': { title: 'PLEINE LONGUEUR 40’ STANDARD', sub: '~25 Palettes Euro · 2× Longueur' },
              '40hc': { title: '+30 CM HAUTEUR (HIGH CUBE)', sub: 'Volume Vertical Maximisé' },
              special: { title: 'UNITÉ FRIGORIFIQUE REEFER', sub: 'Température Dirigée · Open Top · Flat Rack' },
            },
          }
        : {
            lenTitle: 'LENGTH',
            heightTitle: unitId === 'special' ? 'CLIMATE / MODE' : 'INTERIOR HEIGHT',
            badges: {
              '20dc': { title: 'COMPACT 20’ STANDARD', sub: '~11 Euro Pallets · Heavy Cargo' },
              '40dc': { title: 'FULL-LENGTH 40’ STANDARD', sub: '~25 Euro Pallets · 2× Length' },
              '40hc': { title: '+30 CM EXTRA HEIGHT (HIGH CUBE)', sub: '3-Tier Tall Pallet Capacity' },
              special: { title: 'ACTIVE REEFER COOLING UNIT', sub: 'Climate Controlled · Open Top · Flat Rack' },
            },
          };

  const activeBadge = copy.badges[unitId];

  return (
    <div className="relative flex flex-col bg-[#F4F8FD]">
      {/* Main Photorealistic 3D Studio Render Stage */}
      <div className="relative h-64 w-full overflow-hidden bg-gradient-to-b from-[#EDF3FA] via-[#F7FAFE] to-white sm:h-72 lg:h-[340px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={unitId}
            initial={{ opacity: 0, scale: 0.96, x: 18 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 1.02, x: -18 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full"
          >
            <img
              src={cfg.image}
              alt={activeBadge.title}
              className={`h-full w-full object-center ${cfg.imageClass}`}
            />
          </motion.div>
        </AnimatePresence>

        {/* Top Crisp Architectural Difference Pill */}
        <div className="pointer-events-none absolute left-4 right-4 top-4 z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 border border-oval-navy/12 bg-white/95 px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider text-oval-navy uppercase shadow-sm backdrop-blur-md">
            <BadgeIcon className="h-3.5 w-3.5 text-oval-royal" />
            <span>{activeBadge.title}</span>
          </div>
          <span className="border border-oval-royal/20 bg-white/95 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-oval-royal shadow-sm backdrop-blur-md">
            {activeBadge.sub}
          </span>
        </div>

        {/* Bottom Subtle Animated Proportion Comparison Strip */}
        <div className="pointer-events-none absolute bottom-3 left-4 right-4 z-10 grid grid-cols-2 gap-4 border border-oval-navy/10 bg-white/90 px-4 py-2.5 backdrop-blur-md">
          <div>
            <div className="flex items-center justify-between font-mono text-[9px] font-semibold tracking-wider text-oval-muted uppercase">
              <span>{copy.lenTitle}</span>
              <span className="font-bold text-oval-navy">{cfg.lengthLabel}</span>
            </div>
            <div className="mt-1.5 h-1 w-full overflow-hidden bg-oval-ice">
              <motion.div
                className="h-full bg-oval-royal"
                animate={{ width: `${cfg.lengthPct}%` }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between font-mono text-[9px] font-semibold tracking-wider text-oval-muted uppercase">
              <span>{copy.heightTitle}</span>
              <span className="font-bold text-oval-royal">{cfg.heightLabel}</span>
            </div>
            <div className="mt-1.5 h-1 w-full overflow-hidden bg-oval-ice">
              <motion.div
                className="h-full bg-oval-sky"
                animate={{ width: `${cfg.heightPct}%` }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
