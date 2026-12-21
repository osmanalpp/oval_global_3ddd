import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Box,
  Calculator,
  Plane,
  Plus,
  Ship,
  Trash2,
  Truck,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { ScrubbedTextReveal } from './ScrubbedTextReveal';

export interface CalculatorQuoteTransfer {
  serviceType: string;
  cargoWeight: string;
  cargoDimensions: string;
  additionalDetails: string;
  timestamp: number;
}

interface FreightCalculatorSectionProps {
  onTransferToQuote: (payload: CalculatorQuoteTransfer) => void;
}

interface CargoItemRow {
  id: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightKg: number;
  qty: number;
}

type CalcMode = 'air' | 'ocean' | 'road';

export const FreightCalculatorSection: React.FC<FreightCalculatorSectionProps> = ({
  onTransferToQuote,
}) => {
  const { language } = useLanguage();
  const [mode, setMode] = useState<CalcMode>('ocean');
  const [rows, setRows] = useState<CargoItemRow[]>([
    { id: 1, lengthCm: 120, widthCm: 80, heightCm: 120, weightKg: 350, qty: 6 },
  ]);

  const copy = useMemo(() => {
    if (language === 'fr') {
      return {
        eyebrow: 'CALCULATEUR DE VOLUME & ÉQUIPEMENT',
        headline: 'Calculez Votre CBM, Poids Taxable & Conteneur.',
        subtitle:
          'Saisissez les dimensions de vos colis ou palettes pour estimer le volume réel (CBM), le poids volumétrique aérien/routier et l’équipement optimal.',
        modes: [
          { id: 'air' as const, label: 'Fret Aérien (1:6000)', icon: Plane },
          { id: 'ocean' as const, label: 'Maritime & Conteneur', icon: Ship },
          { id: 'road' as const, label: 'Routier (1:3000)', icon: Truck },
        ],
        presetsLabel: 'Formats Rapides',
        presets: [
          { label: 'Carton 60×40×40', l: 60, w: 40, h: 40, kg: 22 },
          { label: 'Palette Euro 120×80×120', l: 120, w: 80, h: 120, kg: 350 },
          { label: 'Palette Ind. 120×100×150', l: 120, w: 100, h: 150, kg: 520 },
        ],
        cols: {
          length: 'Long. (cm)',
          width: 'Larg. (cm)',
          height: 'Haut. (cm)',
          weight: 'Poids/u (kg)',
          qty: 'Qté',
        },
        addRow: 'Ajouter une ligne de colis',
        resultsTitle: 'ANALYSE TECHNIQUE DE LA CARGAISON',
        totalCbm: 'Volume Total (CBM)',
        grossWeight: 'Poids Brut Total',
        volumetricWeight: 'Poids Volumétrique',
        chargeableWeight: 'Poids Taxable Estimé',
        recommendationLabel: 'Équipement Recommandé',
        fillRatesLabel: 'Taux de Remplissage Estimé',
        transferCta: 'Transférer vers le Devis',
        note: 'Calculs indicatifs basés sur les standards IATA (1:6000), ISO 668 et routiers (1:3000). La capacité finale dépend de l’empilement.',
        recs: {
          airVol: 'Fret Aérien (Facturation au Volume)',
          airGross: 'Fret Aérien (Facturation au Poids Brut)',
          lcl: 'Groupage Maritime (LCL) — Idéal sous 15 m³',
          c20: "Conteneur 20' DC (33,2 m³)",
          c40: "Conteneur 40' DC (67,7 m³)",
          c40hc: "Conteneur 40' High Cube (76,3 m³)",
          multi: "Expédition Multi-Conteneurs (40' HC)",
          ltl: 'Groupage Routier (LTL)',
          ftl: 'Camion Complet 13,60 m (FTL)',
          multiTruck: 'Expédition Multi-Camions (FTL)',
        },
        truckLabel: 'Semi-Remorque 13,60 m',
      };
    }

    if (language === 'en') {
      return {
        eyebrow: 'VOLUME, CHARGEABLE WEIGHT & EQUIPMENT CALCULATOR',
        headline: 'Calculate Your CBM, Chargeable Weight & Fit.',
        subtitle:
          'Enter your carton or pallet dimensions to calculate total cubic volume (CBM), IATA air / road volumetric weight, and optimal container or truck allocation.',
        modes: [
          { id: 'air' as const, label: 'Air Freight (1:6000)', icon: Plane },
          { id: 'ocean' as const, label: 'Ocean & Containers', icon: Ship },
          { id: 'road' as const, label: 'Road Freight (1:3000)', icon: Truck },
        ],
        presetsLabel: 'Quick Presets',
        presets: [
          { label: 'Carton 60×40×40', l: 60, w: 40, h: 40, kg: 22 },
          { label: 'Euro Pallet 120×80×120', l: 120, w: 80, h: 120, kg: 350 },
          { label: 'Ind. Pallet 120×100×150', l: 120, w: 100, h: 150, kg: 520 },
        ],
        cols: {
          length: 'Length (cm)',
          width: 'Width (cm)',
          height: 'Height (cm)',
          weight: 'Unit Wt (kg)',
          qty: 'Qty',
        },
        addRow: 'Add cargo line',
        resultsTitle: 'LIVE CARGO SPECIFICATION SUMMARY',
        totalCbm: 'Total Volume (CBM)',
        grossWeight: 'Total Gross Weight',
        volumetricWeight: 'Volumetric Weight',
        chargeableWeight: 'Est. Chargeable Weight',
        recommendationLabel: 'Recommended Equipment',
        fillRatesLabel: 'Estimated Capacity Utilization',
        transferCta: 'Transfer to Quote Form',
        note: 'Indicative calculations based on IATA (1:6000), ISO 668 container, and standard road (1:3000) formulas. Final stowage depends on stackability.',
        recs: {
          airVol: 'Air Cargo (Volumetric Weight Governs)',
          airGross: 'Air Cargo (Actual Gross Weight Governs)',
          lcl: 'Ocean LCL Consolidation — Optimal under 15 m³',
          c20: "20' Standard Dry Container (33.2 m³)",
          c40: "40' Standard Dry Container (67.7 m³)",
          c40hc: "40' High Cube Container (76.3 m³)",
          multi: "Multi-Container Shipment (40' HC)",
          ltl: 'Road LTL / Part-Load Groupage',
          ftl: '13.60 m Full Truckload (FTL)',
          multiTruck: 'Multi-Truck Full Load (FTL)',
        },
        truckLabel: '13.60 m Standard TIR',
      };
    }

    return {
      eyebrow: 'HACİM (CBM), DESİ & EKİPMAN HESAPLAYICI',
      headline: 'Yükünüzün Hacmini ve Doğru Ekipmanı Hesaplayın.',
      subtitle:
        'Koli veya palet ölçülerinizi girerek toplam metreküp (CBM), IATA hava kargo ücretlendirilebilir ağırlığını ve en verimli konteyner veya TIR seçeneğini anında görün.',
      modes: [
        { id: 'air' as const, label: 'Hava Kargo (1:6000)', icon: Plane },
        { id: 'ocean' as const, label: 'Denizyolu & Konteyner', icon: Ship },
        { id: 'road' as const, label: 'Karayolu (1:3000)', icon: Truck },
      ],
      presetsLabel: 'Hızlı Şablon Ekle',
      presets: [
        { label: 'Standart Koli 60×40×40', l: 60, w: 40, h: 40, kg: 22 },
        { label: 'Euro Palet 120×80×120', l: 120, w: 80, h: 120, kg: 350 },
        { label: 'Sanayi Paleti 120×100×150', l: 120, w: 100, h: 150, kg: 520 },
      ],
      cols: {
        length: 'Uzunluk (cm)',
        width: 'Genişlik (cm)',
        height: 'Yükseklik (cm)',
        weight: 'Birim (kg)',
        qty: 'Adet',
      },
      addRow: 'Yeni koli / palet satırı ekle',
      resultsTitle: 'ANLIK YÜK & EKİPMAN ANALİZİ',
      totalCbm: 'Toplam Hacim (CBM)',
      grossWeight: 'Toplam Brüt Ağırlık',
      volumetricWeight: 'Hacimsel Ağırlık (Desi)',
      chargeableWeight: 'Ücretlendirilebilir Ağırlık',
      recommendationLabel: 'Önerilen Taşıma / Ekipman',
      fillRatesLabel: 'Tahmini Ekipman Doluluk Oranı',
      transferCta: 'Bu Hesapla Teklif İste',
      note: 'IATA (1:6000), ISO 668 konteyner ve karayolu (1:3000) standartlarına göre ön hesaplamadır. Kesin istifleme yükün üst üste konabilirliğine göre planlanır.',
      recs: {
        airVol: 'Hava Kargo (Hacimsel Ağırlık Esas Alınır)',
        airGross: 'Hava Kargo (Brüt Ağırlık Esas Alınır)',
        lcl: 'Denizyolu Parsiyel (LCL) — 15 m³ Altı İçin İdeal',
        c20: "20' Standart Konteyner (33.2 m³)",
        c40: "40' Standart Konteyner (67.7 m³)",
        c40hc: "40' High Cube Konteyner (76.3 m³)",
        multi: "Çoklu Konteyner Sevkiyatı (40' HC)",
        ltl: 'Karayolu Parsiyel / Grupaj (LTL)',
        ftl: '13.60 m Komple TIR (FTL)',
        multiTruck: 'Çoklu Komple TIR Sevkiyatı (FTL)',
      },
      truckLabel: '13.60 m Komple TIR',
    };
  }, [language]);

  const updateRow = (id: number, field: keyof Omit<CargoItemRow, 'id'>, raw: string) => {
    const num = Math.max(0, Number(raw) || 0);
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: num } : r)));
  };

  const addRow = (preset?: { l: number; w: number; h: number; kg: number }) => {
    setRows((prev) => [
      ...prev,
      {
        id: Date.now() + Math.floor(Math.random() * 1000),
        lengthCm: preset?.l ?? 120,
        widthCm: preset?.w ?? 80,
        heightCm: preset?.h ?? 100,
        weightKg: preset?.kg ?? 250,
        qty: 1,
      },
    ]);
  };

  const removeRow = (id: number) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const stats = useMemo(() => {
    let totalCbm = 0;
    let totalGrossKg = 0;
    let totalPieces = 0;

    for (const r of rows) {
      const volCm3 = r.lengthCm * r.widthCm * r.heightCm;
      totalCbm += (volCm3 / 1_000_000) * r.qty;
      totalGrossKg += r.weightKg * r.qty;
      totalPieces += r.qty;
    }

    const airVolKg = (totalCbm * 1_000_000) / 6000;
    const roadVolKg = (totalCbm * 1_000_000) / 3000;
    const volumetricKg = mode === 'air' ? airVolKg : mode === 'road' ? roadVolKg : totalCbm * 1000;
    const chargeableKg = Math.max(totalGrossKg, mode === 'ocean' ? totalGrossKg : volumetricKg);

    // Practical usable capacity (85% stowage factor for realistic guidance)
    const pct20 = Math.min(100, Math.round((totalCbm / 28.5) * 100));
    const pct40 = Math.min(100, Math.round((totalCbm / 58.0) * 100));
    const pct40hc = Math.min(100, Math.round((totalCbm / 66.0) * 100));
    const pctTir = Math.min(100, Math.round((totalCbm / 82.0) * 100));

    let recommendation = copy.recs.c20;
    if (mode === 'air') {
      recommendation = airVolKg > totalGrossKg ? copy.recs.airVol : copy.recs.airGross;
    } else if (mode === 'road') {
      if (totalCbm <= 42 && totalGrossKg <= 13000) {
        recommendation = copy.recs.ltl;
      } else if (totalCbm <= 84 && totalGrossKg <= 24000) {
        recommendation = copy.recs.ftl;
      } else {
        recommendation = copy.recs.multiTruck;
      }
    } else {
      if (totalCbm < 15 && totalGrossKg < 12000) {
        recommendation = copy.recs.lcl;
      } else if (totalCbm <= 29 && totalGrossKg <= 27500) {
        recommendation = copy.recs.c20;
      } else if (totalCbm <= 58 && totalGrossKg <= 26500) {
        recommendation = copy.recs.c40;
      } else if (totalCbm <= 67 && totalGrossKg <= 26500) {
        recommendation = copy.recs.c40hc;
      } else {
        recommendation = copy.recs.multi;
      }
    }

    return {
      totalCbm,
      totalGrossKg,
      totalPieces,
      volumetricKg,
      chargeableKg,
      pct20,
      pct40,
      pct40hc,
      pctTir,
      recommendation,
    };
  }, [rows, mode, copy.recs]);

  const handleTransfer = () => {
    const serviceType =
      mode === 'air'
        ? 'Air Freight'
        : mode === 'road'
          ? 'Road Freight'
          : stats.totalCbm >= 15
            ? 'Container Services'
            : 'Ocean Freight';

    const dimsSummary = `${stats.totalCbm.toFixed(2)} m³ (${stats.totalPieces} ${
      language === 'tr' ? 'parça' : language === 'fr' ? 'colis' : 'pcs'
    })`;
    const weightSummary = `${Math.round(stats.totalGrossKg).toLocaleString()} kg`;
    const detailsNote =
      language === 'tr'
        ? `Hesaplayıcı Özeti — Önerilen: ${stats.recommendation} · Hacim: ${stats.totalCbm.toFixed(2)} m³ · Ücretlendirilebilir Ağırlık: ${Math.round(stats.chargeableKg)} kg`
        : language === 'fr'
          ? `Résumé Calculateur — Recommandé : ${stats.recommendation} · Volume : ${stats.totalCbm.toFixed(2)} m³ · Poids Taxable : ${Math.round(stats.chargeableKg)} kg`
          : `Calculator Summary — Recommended: ${stats.recommendation} · Volume: ${stats.totalCbm.toFixed(2)} m³ · Chargeable Wt: ${Math.round(stats.chargeableKg)} kg`;

    onTransferToQuote({
      serviceType,
      cargoWeight: weightSummary,
      cargoDimensions: dimsSummary,
      additionalDetails: detailsNote,
      timestamp: Date.now(),
    });

    const quoteEl = document.getElementById('quote');
    if (quoteEl) {
      quoteEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="calculator"
      aria-labelledby="calculator-heading"
      className="relative border-t border-oval-navy/10 bg-white py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-14">
        {/* Header */}
        <div className="grid grid-cols-1 items-end gap-8 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.22em] text-oval-royal uppercase">
              <Calculator className="h-3.5 w-3.5" />
              <span>{copy.eyebrow}</span>
            </p>
            <ScrubbedTextReveal
              as="h2"
              id="calculator-heading"
              theme="light"
              className="mt-4 font-display text-3xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-4xl lg:text-[3.25rem]"
            >
              {copy.headline}
            </ScrubbedTextReveal>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-oval-muted">{copy.subtitle}</p>
          </div>
        </div>

        {/* Main Split Panel */}
        <div className="grid grid-cols-1 items-stretch border border-oval-navy/12 bg-white shadow-[0_24px_65px_rgba(0,43,91,0.06)] lg:grid-cols-12">
          {/* Left: Mode Switcher + Cargo Rows */}
          <div className="p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-oval-navy/10">
            {/* Transport Mode Selector */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label={copy.eyebrow}>
              {copy.modes.map((m) => {
                const Icon = m.icon;
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(m.id)}
                    className={`focus-ring inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-[11px] font-bold tracking-wider uppercase transition-colors ${
                      active
                        ? 'border-oval-royal bg-oval-royal text-white shadow-sm'
                        : 'border-oval-navy/15 bg-white text-oval-navy hover:border-oval-royal/50 hover:text-oval-royal'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Quick Presets */}
            <div className="mt-6 flex flex-wrap items-center gap-2 border-y border-oval-navy/10 py-3.5">
              <span className="font-mono text-[10px] font-semibold tracking-wider text-oval-muted uppercase">
                {copy.presetsLabel}:
              </span>
              {copy.presets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => addRow(p)}
                  className="focus-ring inline-flex items-center gap-1 rounded-full border border-oval-navy/12 bg-[#F8FBFF] px-3 py-1 text-[11px] font-medium text-oval-navy transition-colors hover:border-oval-royal hover:text-oval-royal"
                >
                  <Plus className="h-3 w-3 text-oval-royal" />
                  <span>{p.label}</span>
                </button>
              ))}
            </div>

            {/* Dynamic Rows */}
            <div className="mt-5 space-y-3">
              {rows.map((row, idx) => (
                <div
                  key={row.id}
                  className="grid grid-cols-2 items-end gap-3 border border-oval-navy/10 bg-[#FAFBFD] p-4 sm:grid-cols-12"
                >
                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`calc-l-${row.id}`}
                      className="block font-mono text-[10px] font-semibold text-oval-muted uppercase"
                    >
                      {copy.cols.length}
                    </label>
                    <input
                      id={`calc-l-${row.id}`}
                      type="number"
                      min={1}
                      max={1400}
                      value={row.lengthCm || ''}
                      onChange={(e) => updateRow(row.id, 'lengthCm', e.target.value)}
                      className="focus-ring mt-1 w-full border border-oval-navy/15 bg-white px-2.5 py-2 font-mono text-xs font-semibold text-oval-navy"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`calc-w-${row.id}`}
                      className="block font-mono text-[10px] font-semibold text-oval-muted uppercase"
                    >
                      {copy.cols.width}
                    </label>
                    <input
                      id={`calc-w-${row.id}`}
                      type="number"
                      min={1}
                      max={400}
                      value={row.widthCm || ''}
                      onChange={(e) => updateRow(row.id, 'widthCm', e.target.value)}
                      className="focus-ring mt-1 w-full border border-oval-navy/15 bg-white px-2.5 py-2 font-mono text-xs font-semibold text-oval-navy"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`calc-h-${row.id}`}
                      className="block font-mono text-[10px] font-semibold text-oval-muted uppercase"
                    >
                      {copy.cols.height}
                    </label>
                    <input
                      id={`calc-h-${row.id}`}
                      type="number"
                      min={1}
                      max={350}
                      value={row.heightCm || ''}
                      onChange={(e) => updateRow(row.id, 'heightCm', e.target.value)}
                      className="focus-ring mt-1 w-full border border-oval-navy/15 bg-white px-2.5 py-2 font-mono text-xs font-semibold text-oval-navy"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label
                      htmlFor={`calc-kg-${row.id}`}
                      className="block font-mono text-[10px] font-semibold text-oval-muted uppercase"
                    >
                      {copy.cols.weight}
                    </label>
                    <input
                      id={`calc-kg-${row.id}`}
                      type="number"
                      min={1}
                      max={30000}
                      value={row.weightKg || ''}
                      onChange={(e) => updateRow(row.id, 'weightKg', e.target.value)}
                      className="focus-ring mt-1 w-full border border-oval-navy/15 bg-white px-2.5 py-2 font-mono text-xs font-semibold text-oval-navy"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`calc-qty-${row.id}`}
                      className="block font-mono text-[10px] font-semibold text-oval-muted uppercase"
                    >
                      {copy.cols.qty}
                    </label>
                    <input
                      id={`calc-qty-${row.id}`}
                      type="number"
                      min={1}
                      max={500}
                      value={row.qty || ''}
                      onChange={(e) => updateRow(row.id, 'qty', e.target.value)}
                      className="focus-ring mt-1 w-full border border-oval-navy/15 bg-white px-2.5 py-2 font-mono text-xs font-semibold text-oval-navy"
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      disabled={rows.length === 1}
                      aria-label={`Remove line ${idx + 1}`}
                      className="focus-ring flex h-9 w-9 items-center justify-center border border-oval-navy/12 bg-white text-oval-muted transition-colors hover:border-red-300 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => addRow()}
              className="focus-ring mt-4 inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-oval-royal uppercase transition-colors hover:text-oval-navy"
            >
              <Plus className="h-4 w-4" />
              <span>{copy.addRow}</span>
            </button>
          </div>

          {/* Right: Live Engineering Readout + Equipment Fit */}
          <div className="flex flex-col justify-between bg-[#F8FBFF] p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-oval-royal uppercase">
                {copy.resultsTitle}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="border border-oval-navy/10 bg-white p-4">
                  <p className="font-mono text-[10px] text-oval-muted uppercase">{copy.totalCbm}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-oval-royal">
                    {stats.totalCbm.toFixed(2)}{' '}
                    <span className="text-sm font-semibold text-oval-navy">m³</span>
                  </p>
                </div>

                <div className="border border-oval-navy/10 bg-white p-4">
                  <p className="font-mono text-[10px] text-oval-muted uppercase">
                    {copy.grossWeight}
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-oval-navy">
                    {Math.round(stats.totalGrossKg).toLocaleString()}{' '}
                    <span className="text-sm font-semibold text-oval-muted">kg</span>
                  </p>
                </div>

                {mode !== 'ocean' && (
                  <>
                    <div className="border border-oval-navy/10 bg-white p-4">
                      <p className="font-mono text-[10px] text-oval-muted uppercase">
                        {copy.volumetricWeight}
                      </p>
                      <p className="mt-1 font-display text-xl font-bold text-oval-navy">
                        {Math.round(stats.volumetricKg).toLocaleString()} kg
                      </p>
                    </div>
                    <div className="border border-oval-royal/25 bg-oval-ice/75 p-4">
                      <p className="font-mono text-[10px] font-semibold text-oval-royal uppercase">
                        {copy.chargeableWeight}
                      </p>
                      <p className="mt-1 font-display text-xl font-bold text-oval-royal">
                        {Math.round(stats.chargeableKg).toLocaleString()} kg
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Recommended Equipment Highlight */}
              <div className="mt-4 border-l-4 border-oval-royal bg-white p-4 shadow-sm">
                <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-oval-muted uppercase">
                  <Box className="h-3.5 w-3.5 text-oval-royal" />
                  <span>{copy.recommendationLabel}</span>
                </p>
                <p className="mt-1.5 font-display text-base font-bold text-oval-navy">
                  {stats.recommendation}
                </p>
              </div>

              {/* Capacity Utilization Bars (Ocean / Road) */}
              {mode !== 'air' && (
                <div className="mt-5 space-y-2.5">
                  <p className="font-mono text-[10px] font-semibold tracking-wider text-oval-muted uppercase">
                    {copy.fillRatesLabel}
                  </p>
                  {(mode === 'ocean'
                    ? [
                        { label: "20' DC", pct: stats.pct20 },
                        { label: "40' DC", pct: stats.pct40 },
                        { label: "40' HC", pct: stats.pct40hc },
                      ]
                    : [{ label: copy.truckLabel, pct: stats.pctTir }]
                  ).map((bar) => (
                    <div key={bar.label}>
                      <div className="flex items-center justify-between font-mono text-[10px] font-semibold text-oval-navy">
                        <span>{bar.label}</span>
                        <span className="text-oval-royal">{bar.pct}%</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-oval-navy/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-oval-royal to-oval-sky transition-all duration-500"
                          style={{ width: `${bar.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-oval-navy/10 pt-5">
              <button
                type="button"
                onClick={handleTransfer}
                className="focus-ring group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-oval-navy px-6 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-oval-royal"
              >
                <span>{copy.transferCta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <p className="mt-3 text-[11px] leading-relaxed text-oval-muted">{copy.note}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
