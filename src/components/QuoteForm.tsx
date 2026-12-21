import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  RotateCcw,
  Send,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { ScrubbedTextReveal } from './ScrubbedTextReveal';
import { QuoteMultimodalShowcase, MultimodalFocusMode } from './QuoteMultimodalShowcase';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER?.replace(/[^\d]/g, '') || '';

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
    'idle' | 'direct-dispatch' | 'live-success' | 'live-error'
  >('idle');
  const [hasBannerError, setHasBannerError] = useState(false);
  const [dioramaFocus, setDioramaFocus] = useState<MultimodalFocusMode>('all');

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
      const mapped: MultimodalFocusMode =
        preselectedService === 'Air Freight'
          ? 'air'
          : preselectedService === 'Ocean Freight'
            ? 'ocean'
            : preselectedService === 'Road Freight'
              ? 'road'
              : preselectedService === 'Container Services'
                ? 'container'
                : preselectedService === 'Warehousing'
                  ? 'warehousing'
                  : 'all';
      setDioramaFocus(mapped);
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
    if (field === 'serviceType') {
      const mapped: MultimodalFocusMode =
        value === 'Air Freight'
          ? 'air'
          : value === 'Ocean Freight'
            ? 'ocean'
            : value === 'Road Freight'
              ? 'road'
              : value === 'Container Services'
                ? 'container'
                : value === 'Warehousing'
                  ? 'warehousing'
                  : 'all';
      setDioramaFocus(mapped);
    }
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
      await new Promise((r) => window.setTimeout(r, 320));
      setSubmitting(false);
      setSubmitState('direct-dispatch');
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

  const localizedServiceType =
    values.serviceType === 'Air Freight'
      ? t.quote.serviceOptions.air
      : values.serviceType === 'Ocean Freight'
        ? t.quote.serviceOptions.ocean
        : values.serviceType === 'Road Freight'
          ? t.quote.serviceOptions.road
          : values.serviceType === 'Container Services'
            ? t.quote.serviceOptions.container
            : values.serviceType === 'Warehousing'
              ? t.quote.serviceOptions.warehousing
              : t.quote.serviceOptions.other;

  const formattedSummaryText = [
    `OVAL GLOBAL — ${t.quote.eyebrow}`,
    `${t.quote.fields.fullName}: ${values.fullName}`,
    `${t.quote.fields.companyName}: ${values.companyName}`,
    `${t.quote.fields.email}: ${values.email}`,
    `${t.quote.fields.phone}: ${values.phone}`,
    `${t.quote.fields.serviceType}: ${localizedServiceType}`,
    `${t.quote.fields.origin}: ${values.origin}`,
    `${t.quote.fields.destination}: ${values.destination}`,
    `${t.quote.fields.cargoWeight}: ${values.cargoWeight}`,
    `${t.quote.fields.cargoDimensions}: ${values.cargoDimensions}`,
    values.additionalDetails.trim()
      ? `${t.quote.fields.additionalDetails}: ${values.additionalDetails.trim()}`
      : null,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsAppQuoteHref = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(formattedSummaryText)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(formattedSummaryText)}`;

  const emailQuoteHref = `mailto:${t.footer.emailValue}?subject=${encodeURIComponent(
    `OVAL GLOBAL — ${localizedServiceType} (${values.origin} → ${values.destination})`
  )}&body=${encodeURIComponent(formattedSummaryText)}`;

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

            {/* Photorealistic 3D Multimodal Logistics Hub Interactive Showcase */}
            <QuoteMultimodalShowcase
              focusMode={dioramaFocus}
              onSelectMode={setDioramaFocus}
            />
          </div>

          {/* Right Column: Quote Form */}
          <div className="border border-oval-navy/12 bg-white p-7 shadow-[0_24px_70px_rgba(0,43,91,0.06)] sm:p-10 lg:col-span-7">
            {submitState === 'direct-dispatch' ? (
              <div className="space-y-6" role="status" aria-live="polite">
                <div className="flex items-start gap-3 border-l-4 border-oval-royal bg-oval-ice/60 p-5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-oval-royal" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-oval-navy">
                      {t.quote.responses.directTitle}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-oval-muted">
                      {t.quote.responses.directMessage}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="font-mono text-xs font-semibold tracking-eyebrow text-oval-muted uppercase">
                    {t.quote.responses.directSummaryLabel}
                  </p>
                  <dl className="mt-3 grid grid-cols-1 gap-3 border border-oval-navy/10 bg-[#F8FBFF] p-5 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="font-mono text-[10px] tracking-wider text-oval-muted uppercase">
                        {t.quote.fields.fullName}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-oval-navy">{values.fullName}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] tracking-wider text-oval-muted uppercase">
                        {t.quote.fields.companyName}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-oval-navy">{values.companyName}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] tracking-wider text-oval-muted uppercase">
                        {t.quote.fields.serviceType}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-oval-royal">{localizedServiceType}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] tracking-wider text-oval-muted uppercase">
                        {t.quote.fields.origin} → {t.quote.fields.destination}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-oval-navy">
                        {values.origin} → {values.destination}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] tracking-wider text-oval-muted uppercase">
                        {t.quote.fields.cargoWeight}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-oval-navy">{values.cargoWeight}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] tracking-wider text-oval-muted uppercase">
                        {t.quote.fields.cargoDimensions}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-oval-navy">{values.cargoDimensions}</dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={whatsAppQuoteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring inline-flex items-center gap-2 rounded-full bg-[#19C450] px-6 py-3.5 font-mono text-xs font-semibold tracking-wider text-white uppercase shadow-[0_10px_24px_rgba(25,196,80,0.28)] transition-colors hover:bg-[#15A843]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{t.quote.responses.sendWhatsAppButton}</span>
                  </a>
                  <a
                    href={emailQuoteHref}
                    className="focus-ring inline-flex items-center gap-2 rounded-full bg-oval-royal px-6 py-3.5 font-mono text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-oval-navy"
                  >
                    <Mail className="h-4 w-4" />
                    <span>{t.quote.responses.sendEmailButton}</span>
                  </a>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="focus-ring inline-flex items-center gap-2 rounded-full border border-oval-navy/20 bg-white px-5 py-3.5 font-mono text-xs font-semibold tracking-wider text-oval-navy uppercase transition-colors hover:border-oval-royal hover:text-oval-royal"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>{t.quote.responses.resetButton}</span>
                  </button>
                </div>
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
                    <option value="Road Freight">{t.quote.serviceOptions.road}</option>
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
                        <span>{t.quote.submitButton}</span>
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
