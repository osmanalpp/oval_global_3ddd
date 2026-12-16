import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, RotateCcw, Send } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { ScrubbedTextReveal } from './ScrubbedTextReveal';

interface QuoteFormProps {
  preselectedService?: string;
}

interface QuoteFormValues {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  serviceType: string;
  origin: string;
  destination: string;
  cargoWeight: string;
  cargoDimensions: string;
  additionalDetails: string;
}

type ValidationErrorKey = 'required' | 'invalidEmail' | 'invalidPhone';
type FormErrors = Partial<Record<keyof QuoteFormValues, ValidationErrorKey>>;

const QUOTE_API_URL: string | undefined = import.meta.env.VITE_QUOTE_API_URL?.trim() || undefined;

export const QuoteForm: React.FC<QuoteFormProps> = ({ preselectedService }) => {
  const { t, language } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();

  const defaultOrigin =
    language === 'tr' ? 'Türkiye' : language === 'fr' ? 'Turquie' : 'Turkey';

  const [values, setValues] = useState<QuoteFormValues>({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    serviceType: 'Air Freight',
    origin: defaultOrigin,
    destination: '',
    cargoWeight: '',
    cargoDimensions: '',
    additionalDetails: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<
    'idle' | 'demo-preview' | 'live-success' | 'live-error'
  >('idle');
  const [hasBannerError, setHasBannerError] = useState(false);
  const [containerVariant, setContainerVariant] = useState<'royal' | 'navy' | 'white'>('royal');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    setValues((prev) => {
      if (
        prev.origin === 'Türkiye' ||
        prev.origin === 'Turkey' ||
        prev.origin === 'Turquie'
      ) {
        return {
          ...prev,
          origin:
            language === 'tr' ? 'Türkiye' : language === 'fr' ? 'Turquie' : 'Turkey',
        };
      }
      return prev;
    });
  }, [language]);

  useEffect(() => {
    if (preselectedService) {
      setValues((prev) => ({ ...prev, serviceType: preselectedService }));
    }
  }, [preselectedService]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!values.fullName.trim()) nextErrors.fullName = 'required';
    if (!values.companyName.trim()) nextErrors.companyName = 'required';
    if (!values.email.trim()) {
      nextErrors.email = 'required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = 'invalidEmail';
    }
    if (!values.phone.trim()) {
      nextErrors.phone = 'required';
    } else if (values.phone.replace(/[^\d]/g, '').length < 7) {
      nextErrors.phone = 'invalidPhone';
    }
    if (!values.origin.trim()) nextErrors.origin = 'required';
    if (!values.destination.trim()) nextErrors.destination = 'required';
    if (!values.cargoWeight.trim()) nextErrors.cargoWeight = 'required';
    if (!values.cargoDimensions.trim()) nextErrors.cargoDimensions = 'required';
    return nextErrors;
  };

  const getErrorText = (field: keyof QuoteFormValues): string | undefined => {
    const key = errors[field];
    return key ? t.quote.validation[key] : undefined;
  };

  const handleChange = (field: keyof QuoteFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
    if (hasBannerError) setHasBannerError(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setHasBannerError(true);
      return;
    }

    setSubmitting(true);
    setHasBannerError(false);

    if (!QUOTE_API_URL) {
      await new Promise((r) => window.setTimeout(r, 420));
      setSubmitting(false);
      setSubmitState('demo-preview');
      return;
    }

    try {
      const response = await fetch(QUOTE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      setSubmitState('live-success');
    } catch {
      setSubmitState('live-error');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitState('idle');
    setErrors({});
    setHasBannerError(false);
  };

  const handleContainerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 6, ry: nx * 8 });
  };

  const containerFilterStyle =
    containerVariant === 'navy'
      ? 'brightness(0.72) contrast(1.18) saturate(1.1)'
      : containerVariant === 'white'
        ? 'grayscale(0.92) brightness(1.24) contrast(0.95)'
        : 'none';

  const inputBase =
    'focus-ring mt-1.5 w-full border bg-white px-4 py-3 text-sm text-oval-navy placeholder:text-slate-400 transition-colors';

  const getFieldClass = (field: keyof QuoteFormValues) =>
    `${inputBase} ${
      errors[field]
        ? 'border-red-500 bg-red-50/30'
        : 'border-oval-navy/15 hover:border-oval-navy/35 focus:border-oval-royal'
    }`;

  return (
    <section
      id="quote"
      aria-labelledby="quote-heading"
      className="relative border-t border-oval-navy/10 bg-[#F8FBFF] py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Scrubbed Header + Photorealistic 3D Studio ISO Container */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold tracking-[0.22em] text-oval-royal uppercase">
              {t.quote.eyebrow}
            </p>
            <ScrubbedTextReveal
              as="h2"
              id="quote-heading"
              theme="light"
              className="mt-4 font-display text-4xl font-bold leading-[1.02] tracking-[-0.04em] sm:text-5xl"
            >
              {t.quote.headline}
            </ScrubbedTextReveal>
            <p className="mt-4 text-base leading-relaxed text-oval-muted">
              {t.quote.subtitle}
            </p>

            {/* Studio Photorealistic 40ft ISO Container Interactive Showcase */}
            <div className="mt-10 border border-oval-navy/12 bg-white shadow-[0_20px_55px_rgba(0,43,91,0.06)]">
              <div
                onMouseMove={handleContainerMove}
                onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
                data-cursor="INSPECT"
                className="relative h-72 w-full overflow-hidden bg-[#F1F6FC] sm:h-80"
                style={{ perspective: '1000px' }}
              >
                <div
                  className="h-full w-full transition-transform duration-500 ease-out"
                  style={{
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.04)`,
                  }}
                >
                  <img
                    src="/images/iso-container.jpg"
                    alt={t.quote.containerCaption}
                    className="h-full w-full object-cover transition-[filter] duration-500"
                    style={{ filter: containerFilterStyle }}
                    loading="lazy"
                  />
                </div>
                <div className="pointer-events-none absolute left-4 top-4 border border-oval-navy/10 bg-white/85 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-oval-navy backdrop-blur-md">
                  40FT HIGH CUBE · ISO
                </div>
              </div>

              {/* Container Finish Selector + Spec Caption */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-oval-navy/10 px-5 py-4">
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-wider text-oval-royal uppercase">
                    {t.quote.containerCaption}
                  </p>
                  <p className="mt-0.5 text-[11px] text-oval-muted">{t.quote.containerSpec}</p>
                </div>

                <div
                  className="flex items-center gap-2"
                  role="group"
                  aria-label={t.quote.containerSwatches.groupLabel}
                >
                  {(
                    [
                      { id: 'royal', color: '#0057FF', label: t.quote.containerSwatches.royal },
                      { id: 'navy', color: '#002B5B', label: t.quote.containerSwatches.navy },
                      { id: 'white', color: '#F8FAFC', label: t.quote.containerSwatches.white },
                    ] as const
                  ).map((swatch) => (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => setContainerVariant(swatch.id)}
                      aria-label={swatch.label}
                      aria-pressed={containerVariant === swatch.id}
                      className={`focus-ring h-6 w-6 rounded-full border transition-transform ${
                        containerVariant === swatch.id
                          ? 'scale-110 border-oval-royal ring-2 ring-oval-royal/30'
                          : 'border-oval-navy/25'
                      }`}
                      style={{ backgroundColor: swatch.color }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {!QUOTE_API_URL && (
              <div className="mt-6 flex items-start gap-3 border border-oval-royal/20 bg-oval-ice/70 p-4 text-xs leading-relaxed text-oval-navy">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-oval-royal" />
                <div>
                  <p className="font-semibold text-oval-navy">{t.quote.demoBannerTitle}</p>
                  <p className="mt-1 text-oval-muted">{t.quote.demoBannerDesc}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Quote Form */}
          <div className="border border-oval-navy/12 bg-white p-7 shadow-[0_24px_70px_rgba(0,43,91,0.06)] sm:p-10 lg:col-span-7">
            {submitState === 'demo-preview' ? (
              <div className="space-y-6" role="status" aria-live="polite">
                <div className="flex items-start gap-3 border-l-4 border-oval-royal bg-oval-ice/60 p-5">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-oval-royal" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-oval-navy">
                      {t.quote.responses.demoTitle}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-oval-muted">
                      {t.quote.responses.demoMessage}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="font-mono text-xs font-semibold tracking-eyebrow text-oval-muted uppercase">
                    {t.quote.responses.demoPayloadLabel}
                  </p>
                  <pre className="mt-3 max-h-72 overflow-auto border border-oval-navy/10 bg-[#F8FBFF] p-4 font-mono text-xs text-oval-navy">
                    {JSON.stringify(values, null, 2)}
                  </pre>
                </div>

                <button
                  type="button"
                  onClick={resetForm}
                  className="focus-ring inline-flex items-center gap-2 rounded-full bg-oval-navy px-7 py-3.5 font-mono text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-oval-royal"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t.quote.responses.resetButton}</span>
                </button>
              </div>
            ) : submitState === 'live-success' ? (
              <div className="space-y-6" role="status" aria-live="polite">
                <div className="flex items-start gap-3 border-l-4 border-emerald-600 bg-emerald-50 p-5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-oval-navy">
                      {t.quote.responses.liveSuccessTitle}
                    </h3>
                    <p className="mt-1.5 text-sm text-oval-muted">
                      {t.quote.responses.liveSuccessMessage}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={resetForm}
                  className="focus-ring inline-flex items-center gap-2 rounded-full bg-oval-royal px-7 py-3.5 font-mono text-xs font-semibold tracking-wider text-white uppercase hover:bg-oval-navy"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t.quote.responses.resetButton}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {submitState === 'live-error' && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 border border-red-300 bg-red-50 p-4 text-sm text-red-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <p className="font-semibold">{t.quote.responses.liveErrorTitle}</p>
                      <p className="mt-0.5 text-xs">{t.quote.responses.liveErrorMessage}</p>
                    </div>
                  </div>
                )}

                {hasBannerError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{t.quote.validation.fixErrors}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="quote-fullName" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.fullName} *
                    </label>
                    <input
                      id="quote-fullName"
                      type="text"
                      autoComplete="name"
                      value={values.fullName}
                      onChange={(e) => handleChange('fullName', e.target.value)}
                      placeholder={t.quote.placeholders.fullName}
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'err-fullName' : undefined}
                      className={getFieldClass('fullName')}
                    />
                    {getErrorText('fullName') && (
                      <p id="err-fullName" className="mt-1 text-xs text-red-600">
                        {getErrorText('fullName')}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="quote-companyName" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.companyName} *
                    </label>
                    <input
                      id="quote-companyName"
                      type="text"
                      autoComplete="organization"
                      value={values.companyName}
                      onChange={(e) => handleChange('companyName', e.target.value)}
                      placeholder={t.quote.placeholders.companyName}
                      aria-invalid={Boolean(errors.companyName)}
                      aria-describedby={errors.companyName ? 'err-companyName' : undefined}
                      className={getFieldClass('companyName')}
                    />
                    {getErrorText('companyName') && (
                      <p id="err-companyName" className="mt-1 text-xs text-red-600">
                        {getErrorText('companyName')}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="quote-email" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.email} *
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      autoComplete="email"
                      value={values.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder={t.quote.placeholders.email}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'err-email' : undefined}
                      className={getFieldClass('email')}
                    />
                    {getErrorText('email') && (
                      <p id="err-email" className="mt-1 text-xs text-red-600">
                        {getErrorText('email')}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="quote-phone" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.phone} *
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      autoComplete="tel"
                      value={values.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder={t.quote.placeholders.phone}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'err-phone' : undefined}
                      className={getFieldClass('phone')}
                    />
                    {getErrorText('phone') && (
                      <p id="err-phone" className="mt-1 text-xs text-red-600">
                        {getErrorText('phone')}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="quote-serviceType" className="block text-xs font-semibold text-oval-navy">
                    {t.quote.fields.serviceType} *
                  </label>
                  <select
                    id="quote-serviceType"
                    value={values.serviceType}
                    onChange={(e) => handleChange('serviceType', e.target.value)}
                    className={getFieldClass('serviceType')}
                  >
                    <option value="Air Freight">{t.quote.serviceOptions.air}</option>
                    <option value="Ocean Freight">{t.quote.serviceOptions.ocean}</option>
                    <option value="Container Services">{t.quote.serviceOptions.container}</option>
                    <option value="Warehousing">{t.quote.serviceOptions.warehousing}</option>
                    <option value="Other Logistics Services">{t.quote.serviceOptions.other}</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="quote-origin" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.origin} *
                    </label>
                    <input
                      id="quote-origin"
                      type="text"
                      value={values.origin}
                      onChange={(e) => handleChange('origin', e.target.value)}
                      placeholder={t.quote.placeholders.origin}
                      aria-invalid={Boolean(errors.origin)}
                      aria-describedby={errors.origin ? 'err-origin' : undefined}
                      className={getFieldClass('origin')}
                    />
                    {getErrorText('origin') && (
                      <p id="err-origin" className="mt-1 text-xs text-red-600">
                        {getErrorText('origin')}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="quote-destination" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.destination} *
                    </label>
                    <input
                      id="quote-destination"
                      type="text"
                      value={values.destination}
                      onChange={(e) => handleChange('destination', e.target.value)}
                      placeholder={t.quote.placeholders.destination}
                      aria-invalid={Boolean(errors.destination)}
                      aria-describedby={errors.destination ? 'err-destination' : undefined}
                      className={getFieldClass('destination')}
                    />
                    {getErrorText('destination') && (
                      <p id="err-destination" className="mt-1 text-xs text-red-600">
                        {getErrorText('destination')}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="quote-cargoWeight" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.cargoWeight} *
                    </label>
                    <input
                      id="quote-cargoWeight"
                      type="text"
                      value={values.cargoWeight}
                      onChange={(e) => handleChange('cargoWeight', e.target.value)}
                      placeholder={t.quote.placeholders.cargoWeight}
                      aria-invalid={Boolean(errors.cargoWeight)}
                      aria-describedby={errors.cargoWeight ? 'err-cargoWeight' : undefined}
                      className={getFieldClass('cargoWeight')}
                    />
                    {getErrorText('cargoWeight') && (
                      <p id="err-cargoWeight" className="mt-1 text-xs text-red-600">
                        {getErrorText('cargoWeight')}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="quote-cargoDimensions" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.cargoDimensions} *
                    </label>
                    <input
                      id="quote-cargoDimensions"
                      type="text"
                      value={values.cargoDimensions}
                      onChange={(e) => handleChange('cargoDimensions', e.target.value)}
                      placeholder={t.quote.placeholders.cargoDimensions}
                      aria-invalid={Boolean(errors.cargoDimensions)}
                      aria-describedby={errors.cargoDimensions ? 'err-cargoDimensions' : undefined}
                      className={getFieldClass('cargoDimensions')}
                    />
                    {getErrorText('cargoDimensions') && (
                      <p id="err-cargoDimensions" className="mt-1 text-xs text-red-600">
                        {getErrorText('cargoDimensions')}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="quote-additionalDetails" className="block text-xs font-semibold text-oval-navy">
                    {t.quote.fields.additionalDetails}
                  </label>
                  <textarea
                    id="quote-additionalDetails"
                    rows={4}
                    value={values.additionalDetails}
                    onChange={(e) => handleChange('additionalDetails', e.target.value)}
                    placeholder={t.quote.placeholders.additionalDetails}
                    className={getFieldClass('additionalDetails')}
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="focus-ring inline-flex w-full items-center justify-center gap-3 rounded-full bg-oval-royal px-8 py-4 font-mono text-xs font-semibold tracking-[0.14em] text-white uppercase shadow-[0_12px_30px_rgba(0,87,255,0.22)] transition-colors hover:bg-oval-navy disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{t.quote.submittingButton}</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>
                          {QUOTE_API_URL ? t.quote.submitButton : t.quote.demoSubmitButton}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
