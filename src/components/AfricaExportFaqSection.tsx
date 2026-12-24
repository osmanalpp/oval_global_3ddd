import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, FileCheck2, Globe2, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { ScrubbedTextReveal } from './ScrubbedTextReveal';

export const AfricaExportFaqSection: React.FC = () => {
  const { language } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number>(0);

  const copy = useMemo(() => {
    if (language === 'fr') {
      return {
        eyebrow: 'GUIDE EXPORT MONDIAL & AFRIQUE · FAQ',
        headline: 'Documents Clés & Questions Fréquentes.',
        subtitle:
          'Préparez vos expéditions internationales au départ de la Turquie vers le monde entier — avec un focus particulier sur les certificats de suivi africains (BESC / ECTN), le poids taxable et le choix FCL/LCL.',
        guideTitle: 'Certificats & Conformité par Corridor',
        corridors: [
          {
            code: 'AFRIQUE DE L’OUEST & CENTRALE',
            badge: 'BESC · ECTN · BSC · FERI · CNCA',
            detail:
              'La majorité des ports d’Afrique de l’Ouest et Centrale exigent un Bordereau Électronique de Suivi des Cargaisons validé avant l’arrivée du navire.',
          },
          {
            code: 'AFRIQUE DE L’EST & CORNE',
            badge: 'PVoC · CoC · IDF',
            detail:
              'Les expéditions vers les ports d’Afrique de l’Est nécessitent souvent une inspection avant embarquement (CoC / PVoC) et des documents douaniers complets.',
          },
          {
            code: 'AFRIQUE DU NORD & MAGHREB',
            badge: 'EUR.1 · CERTIFICAT D’ORIGINE',
            detail:
              'Facture commerciale conforme, liste de colisage détaillée et certificat d’origine ou EUR.1 pour un dédouanement rapide en Méditerranée.',
          },
        ],
        ctaLabel: 'Consulter Notre Équipe Export',
        faqs: [
          {
            q: 'Un certificat BESC / ECTN / FERI est-il obligatoire pour exporter vers l’Afrique ?',
            a: 'Pour la plupart des destinations en Afrique de l’Ouest et Centrale (Côte d’Ivoire, Sénégal, Cameroun, RDC, Angola, Bénin, Togo, Ghana, etc.), un certificat électronique de suivi de cargaison est obligatoire avant le dédouanement portuaire. OVAL GLOBAL vous guide sur le document exact requis par pays de destination dès la réservation.',
          },
          {
            q: 'Comment est calculé le poids taxable (Chargeable Weight) en fret aérien ?',
            a: 'Conformément aux règles IATA, on compare le poids brut réel (kg) au poids volumétrique calculé selon la formule (Longueur × Largeur × Hauteur en cm) ÷ 6000. La valeur la plus élevée sert de base tarifaire. Vous pouvez l’estimer instantanément dans notre calculateur ci-dessus.',
          },
          {
            q: 'Quelle est la différence entre FCL et LCL en fret maritime ?',
            a: 'Le FCL (Full Container Load) réserve un conteneur entier (20’ DC, 40’ DC ou 40’ HC) exclusivement pour votre marchandise, recommandé généralement à partir de 15 m³. Le LCL (Less than Container Load) permet de regrouper des volumes plus modestes et de ne payer que l’espace réellement occupé.',
          },
          {
            q: 'Comment fonctionnent vos solutions de transport routier FTL et LTL ?',
            a: 'Nous assurons l’enlèvement direct depuis vos usines ou entrepôts en Turquie en camion complet (FTL 13,60 m / 33 palettes Euro) ou en groupage (LTL), avec liaison fluide vers les ports maritimes, aéroports cargo et corridors routiers internationaux.',
          },
          {
            q: 'Quelles garanties apportent l’accréditation IATA et la licence TİO ?',
            a: 'L’accréditation IATA certifie notre conformité aux normes internationales du fret aérien et l’émission directe de LTA (AWB). La licence officielle turque TİO habilite légalement OVAL GLOBAL à organiser des opérations multimodales aériennes, maritimes, routières et conteneurisées au départ de la Turquie.',
          },
          {
            q: 'Proposez-vous l’entreposage et la consolidation export en Turquie avant expédition ?',
            a: 'Oui. Nous réceptionnons vos marchandises provenant de différents fournisseurs en Turquie, assurons le contrôle, la palettisation, l’étiquetage et la consolidation avant chargement aérien ou mise en conteneur vers l’Afrique.',
          },
        ],
      };
    }

    if (language === 'en') {
      return {
        eyebrow: 'GLOBAL & AFRICA EXPORT GUIDE · FAQ',
        headline: 'Essential Documentation & Key Answers.',
        subtitle:
          'Navigate worldwide Turkey-origin shipping requirements with confidence—including specialized Africa cargo tracking notes (ECTN / BESC), chargeable weight, and container selection.',
        guideTitle: 'Regional Compliance & Documentation Snapshot',
        corridors: [
          {
            code: 'WEST & CENTRAL AFRICA',
            badge: 'ECTN · BESC · BSC · FERI · CNCA',
            detail:
              'Most West and Central African maritime gateways require a validated Electronic Cargo Tracking Note prior to vessel arrival to prevent port penalties.',
          },
          {
            code: 'EAST AFRICA & HORN',
            badge: 'PVoC · CoC · IDF',
            detail:
              'East African commercial corridors commonly require Pre-Export Verification of Conformity (PVoC / CoC) and structured transit documentation.',
          },
          {
            code: 'NORTH AFRICA & MAGHREB',
            badge: 'EUR.1 · CERTIFICATE OF ORIGIN',
            detail:
              'Aligned commercial invoices, packing lists, and EUR.1 / Certificate of Origin documentation support smooth Mediterranean customs clearance.',
          },
        ],
        ctaLabel: 'Consult Our Export Desk',
        faqs: [
          {
            q: 'Is an ECTN / BESC / FERI certificate mandatory when shipping to Africa?',
            a: 'For most West and Central African destinations (such as Ivory Coast, Senegal, Cameroon, DR Congo, Angola, Ghana, Benin, and Togo), an electronic cargo waiver certificate is mandatory for destination customs clearance. OVAL GLOBAL advises on the exact country-specific requirement at booking.',
          },
          {
            q: 'How is Chargeable Weight calculated for international air freight?',
            a: 'Under IATA standards, carriers compare Actual Gross Weight (kg) against Volumetric Weight calculated as (Length × Width × Height in cm) ÷ 6000. Whichever figure is higher becomes the chargeable weight. You can calculate both instantly in our CBM & Weight tool above.',
          },
          {
            q: 'What is the difference between FCL and LCL ocean freight?',
            a: 'FCL (Full Container Load) dedicates an entire 20’ DC, 40’ DC, or 40’ HC container exclusively to your cargo—typically optimal above 15 m³ or for sensitive shipments. LCL (Less than Container Load) consolidates smaller shipments so you only pay for the cubic meters you occupy.',
          },
          {
            q: 'How do your FTL and LTL road freight services operate?',
            a: 'We coordinate factory-gate pickups across Turkey using dedicated 13.60 m Full Truckload (FTL) trailers or flexible Less-Than-Truckload (LTL) groupage, linking seamlessly with international road corridors, maritime export ports, and air cargo terminals.',
          },
          {
            q: 'What assurance do IATA accreditation and the TİO license provide?',
            a: 'IATA accreditation confirms compliance with global aviation cargo standards and Air Waybill (AWB) operations. The official Turkish TİO license legally authorizes OVAL GLOBAL to organize domestic and international multimodal air, ocean, road, and container freight.',
          },
          {
            q: 'Can you consolidate goods from multiple suppliers in Turkey before export?',
            a: 'Yes. Our export warehousing workflow allows you to receive cargo from multiple Turkish manufacturers, verify and palletize shipments, and consolidate them into a single air cargo uplift or ocean container bound for Africa.',
          },
        ],
      };
    }

    return {
      eyebrow: 'KÜRESEL & AFRİKA İHRACAT REHBERİ · SSS',
      headline: 'Uluslararası Evraklar ve Sıkça Sorulan Sorular.',
      subtitle:
        'Türkiye’den dünyanın her noktasına yapılan hava, deniz ve karayolu gönderilerinde en çok merak edilen küresel süreçler, Afrika yükleme sertifikaları (ECTN / BESC), hacimsel ağırlık ve ekipman seçimi.',
      guideTitle: 'Bölgelere Göre Temel Afrika İhracat Belgeleri',
      corridors: [
        {
          code: 'BATI & ORTA AFRİKA',
          badge: 'ECTN · BESC · BSC · FERI · CNCA',
          detail:
            'Batı ve Orta Afrika limanlarının büyük bölümünde, yük gemisi varmadan önce onaylanmış Elektronik Yük Takip Sertifikası (ECTN/BESC) zorunludur.',
        },
        {
          code: 'DOĞU AFRİKA & BOYNUZ',
          badge: 'PVoC · CoC · IDF',
          detail:
            'Doğu Afrika ticaret koridorlarında birçok ürün grubu için yükleme öncesi uygunluk sertifikası (PVoC / CoC) ve eksiksiz transit evrakı talep edilir.',
        },
        {
          code: 'KUZEY AFRİKA & MAĞRİP',
          badge: 'EUR.1 · MENŞE ŞAHADETNAMESİ',
          detail:
            'Akdeniz ve Mağrip limanlarında hızlı gümrükleme için ticari fatura, çeki listesi ve ülke anlaşmasına uygun EUR.1 / Menşe belgeleri önem taşır.',
        },
      ],
      ctaLabel: 'Afrika Gönderiniz İçin Danışın',
      faqs: [
        {
          q: 'Afrika ülkelerine ihracatta ECTN / BESC / FERI belgesi zorunlu mudur?',
          a: 'Fildişi Sahili, Senegal, Kamerun, Gana, Benin, Togo, Demokratik Kongo ve Angola başta olmak üzere Batı ve Orta Afrika ülkelerinin çoğunda varış limanında gümrük çekimi için elektronik yük takip sertifikası (ECTN / BESC / BSC / FERI / CNCA) zorunludur. OVAL GLOBAL, rezervasyon aşamasında varış ülkesine göre gereken belgeler konusunda operasyonel yönlendirme sağlar.',
        },
        {
          q: 'Hava kargoda ücretlendirilebilir ağırlık (Chargeable Weight) nasıl hesaplanır?',
          a: 'Uluslararası IATA kurallarına göre yükün gerçek brüt ağırlığı (kg) ile hacimsel ağırlığı ((Uzunluk × Genişlik × Yükseklik cm) ÷ 6000) karşılaştırılır; hangisi yüksekse navlun o değer üzerinden hesaplanır. Yukarıdaki Hacim ve Desi Hesaplayıcı ile anında ön hesaplama yapabilirsiniz.',
        },
        {
          q: 'Denizyolu taşımacılığında FCL ile LCL arasındaki fark nedir?',
          a: 'FCL (Komple Konteyner) tüm 20’ DC, 40’ DC veya 40’ HC konteynerin yalnızca sizin yükünüze tahsis edilmesidir; genellikle 15 m³ üzeri veya hassas yüklerde tercih edilir. LCL (Parsiyel) ise daha küçük hacimli gönderilerin konsolide edilerek yalnızca kapladığı metreküp kadar ücretlendirilmesini sağlar.',
        },
        {
          q: 'Karayolu FTL ve LTL taşımacılık süreçleriniz nasıl işliyor?',
          a: 'Türkiye genelindeki fabrika ve depolardan 13.60 m Komple TIR (FTL) veya Parsiyel/Grupaj (LTL) araçlarla yükleme yapıyor; uluslararası karayolu hatlarına, ihracat limanlarına ve hava kargo terminallerine senkron bağlantı sağlıyoruz.',
        },
        {
          q: 'IATA Yetkili Acentesi ve TİO Yetki Belgesi ne güvence sağlar?',
          a: 'IATA akreditasyonu uluslararası hava kargo operasyonları ve konşimento (AWB) süreçlerinde küresel havacılık standartlarına uyumu belgeler. T.C. Ulaştırma ve Altyapı Bakanlığı onaylı TİO Yetki Belgesi ise OVAL GLOBAL’in hava, deniz, karayolu ve konteyner taşımacılığını yasal yetkiyle organize ettiğini teyit eder.',
        },
        {
          q: 'Türkiye’deki farklı tedarikçilerden gelen ürünleri depolayıp tek sevkiyatta birleştiriyor musunuz?',
          a: 'Evet. İhracat depolama ve konsolidasyon hizmetimiz kapsamında Türkiye’deki farklı üreticilerden gelen kolilerinizi kabul ediyor, kontrol edip paletleyerek tek bir hava kargo veya denizyolu konteyner yüklemesinde Afrika’ya sevk ediyoruz.',
        },
      ],
    };
  }, [language]);

  return (
    <section
      id="africa-guide"
      aria-labelledby="africa-guide-heading"
      className="relative border-t border-oval-navy/10 bg-[#F8FBFF] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Africa Trade Compliance Snapshot */}
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.22em] text-oval-royal uppercase">
              <Globe2 className="h-3.5 w-3.5" />
              <span>{copy.eyebrow}</span>
            </p>
            <ScrubbedTextReveal
              as="h2"
              id="africa-guide-heading"
              theme="light"
              className="mt-4 font-display text-3xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-4xl"
            >
              {copy.headline}
            </ScrubbedTextReveal>
            <p className="mt-4 text-base leading-relaxed text-oval-muted">{copy.subtitle}</p>

            <div className="mt-8 border border-oval-navy/12 bg-white p-6 shadow-[0_18px_50px_rgba(0,43,91,0.05)]">
              <p className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.18em] text-oval-navy uppercase">
                <FileCheck2 className="h-4 w-4 text-oval-royal" />
                <span>{copy.guideTitle}</span>
              </p>

              <div className="mt-5 divide-y divide-oval-navy/10">
                {copy.corridors.map((c) => (
                  <div key={c.code} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold tracking-wider text-oval-navy uppercase">
                        {c.code}
                      </span>
                      <span className="rounded-full bg-oval-ice px-2.5 py-0.5 font-mono text-[10px] font-bold text-oval-royal">
                        {c.badge}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-oval-muted">{c.detail}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-oval-navy/10 pt-5">
                <a
                  href="#quote"
                  className="focus-ring group inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] text-oval-royal uppercase transition-colors hover:text-oval-navy"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{copy.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Accessible FAQ Accordion */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-oval-navy/12 border-y border-oval-navy/12 bg-white shadow-[0_18px_55px_rgba(0,43,91,0.04)]">
              {copy.faqs.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${idx}`}
                      className="focus-ring flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#FAFBFD] sm:px-8 sm:py-6"
                    >
                      <div className="flex items-start gap-4">
                        <span className="mt-0.5 font-mono text-xs font-bold text-oval-royal">
                          0{idx + 1}
                        </span>
                        <span className="font-display text-base font-bold leading-snug text-oval-navy sm:text-lg">
                          {item.q}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-oval-royal transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-panel-${idx}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-6 pb-6 pl-14 text-sm leading-relaxed text-oval-muted sm:px-8 sm:pl-16">
                            {item.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
