import React, { useEffect, useRef, useState } from 'react';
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
import { TURNSTILE_SITE_KEY, TurnstileWidget } from './TurnstileWidget';
import type { CalculatorQuoteTransfer } from './FreightCalculatorSection';
import {
  buildPayloadFingerprint,
  evaluateQuoteSecurity,
  recordQuoteSubmission,
  sanitizeField,
  solveProofOfWork,
} from '../utils/quoteSecurity';

import {
  WHATSAPP_AIR_CARGO,
  WHATSAPP_CONTAINER_WAREHOUSE,
} from './WhatsAppWidget';

interface QuoteFormProps {
  preselectedService?: string;
  calculatorPrefill?: CalculatorQuoteTransfer;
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

const QUOTE_API_URL: string = import.meta.env.VITE_QUOTE_API_URL?.trim() || '/api/quote';
const QUOTE_CHALLENGE_URL: string = QUOTE_API_URL.replace(/\/quote$/, '/quote-challenge');

interface ServerChallenge {
  challenge: string;
  issuedAt: number;
  difficulty: number;
  sig: string;
}

export const QuoteForm: React.FC<QuoteFormProps> = ({
  preselectedService,
  calculatorPrefill,
}) => {
  const { t, language } = useLanguage();

  const defaultOrigin =
    language === 'tr' ? 'Türkiye' : language === 'fr' ? 'Turquie' : 'Turkey';

  const [values, setValues] = useState<QuoteFormValues>({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    serviceType: '',
    origin: defaultOrigin,
    destination: '',
    cargoWeight: '',
    cargoDimensions: '',
    additionalDetails: '',
  });

  // Dual invisible honeypot traps (untouched by human users; catches auto-fill spam bots)
  const [honeypot, setHoneypot] = useState('');
  const [honeypotFax, setHoneypotFax] = useState('');
  const formMountedAtRef = useRef<number>(Date.now());
  const challengeRef = useRef<ServerChallenge | null>(null);

  const [errors, setErrors] = useState<FormErrors>({});
  const [securityError, setSecurityError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileError, setTurnstileError] = useState<string | undefined>(undefined);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<
    'idle' | 'direct-dispatch' | 'live-success' | 'live-error'
  >('idle');
  const [hasBannerError, setHasBannerError] = useState(false);
  const [dioramaFocus, setDioramaFocus] = useState<MultimodalFocusMode>('all');

  const fetchChallenge = async (): Promise<ServerChallenge | null> => {
    try {
      const res = await fetch(QUOTE_CHALLENGE_URL, { method: 'GET', cache: 'no-store' });
      if (!res.ok) return null;
      const data = await res.json();
      if (data?.ok && data.challenge && data.sig) {
        const next: ServerChallenge = {
          challenge: data.challenge,
          issuedAt: Number(data.issuedAt),
          difficulty: Number(data.difficulty),
          sig: data.sig,
        };
        challengeRef.current = next;
        return next;
      }
    } catch {
      // Handled gracefully on submit
    }
    return null;
  };

  useEffect(() => {
    void fetchChallenge();
  }, []);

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

  useEffect(() => {
    if (!calculatorPrefill) return;
    setValues((prev) => ({
      ...prev,
      serviceType: calculatorPrefill.serviceType,
      cargoWeight: calculatorPrefill.cargoWeight,
      cargoDimensions: calculatorPrefill.cargoDimensions,
      additionalDetails: calculatorPrefill.additionalDetails,
    }));
    const mapped: MultimodalFocusMode =
      calculatorPrefill.serviceType === 'Air Freight'
        ? 'air'
        : calculatorPrefill.serviceType === 'Ocean Freight'
          ? 'ocean'
          : calculatorPrefill.serviceType === 'Road Freight'
            ? 'road'
            : calculatorPrefill.serviceType === 'Container Services'
              ? 'container'
              : calculatorPrefill.serviceType === 'Warehousing'
                ? 'warehousing'
                : 'all';
    setDioramaFocus(mapped);
    setSubmitState('idle');
  }, [calculatorPrefill]);

  /**
   * Full Name, Email, and Service Type are required. Optional phone number is only
   * format-validated when the user chooses to enter one.
   */
  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!values.fullName.trim()) {
      nextErrors.fullName = 'required';
    }
    if (!values.email.trim()) {
      nextErrors.email = 'required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
      nextErrors.email = 'invalidEmail';
    }
    if (!values.serviceType.trim()) {
      nextErrors.serviceType = 'required';
    }
    if (values.phone.trim() && values.phone.replace(/[^\d]/g, '').length < 7) {
      nextErrors.phone = 'invalidPhone';
    }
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
    if (securityError) setSecurityError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityError(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setHasBannerError(true);
      return;
    }

    const sanitizedPayload: QuoteFormValues = {
      fullName: sanitizeField(values.fullName, 100),
      companyName: sanitizeField(values.companyName, 120),
      email: sanitizeField(values.email, 150),
      phone: sanitizeField(values.phone, 32),
      serviceType: sanitizeField(values.serviceType, 60),
      origin: sanitizeField(values.origin, 120),
      destination: sanitizeField(values.destination, 120),
      cargoWeight: sanitizeField(values.cargoWeight, 80),
      cargoDimensions: sanitizeField(values.cargoDimensions, 80),
      additionalDetails: sanitizeField(values.additionalDetails, 1200, true),
    };

    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setTurnstileError(t.quote.validation.recaptchaRequired);
      return;
    }

    const fingerprint = buildPayloadFingerprint(sanitizedPayload);
    const securityCheck = evaluateQuoteSecurity({
      honeypotValue: `${honeypot}${honeypotFax}`,
      mountedAtMs: formMountedAtRef.current,
      email: sanitizedPayload.email,
      payloadFingerprint: fingerprint,
    });

    if (!securityCheck.allowed) {
      if (securityCheck.reason === 'cooldown') {
        setSecurityError(t.quote.validation.cooldownError);
      } else if (securityCheck.reason === 'hourlyLimit') {
        setSecurityError(t.quote.validation.hourlyLimitError);
      } else if (securityCheck.reason === 'duplicate') {
        setSecurityError(t.quote.validation.duplicateError);
      } else {
        setSecurityError(t.quote.validation.botError);
      }
      return;
    }

    setValues(sanitizedPayload);
    setSubmitting(true);
    setHasBannerError(false);
    setTurnstileError(undefined);

    try {
      let activeChallenge = challengeRef.current;
      if (!activeChallenge) {
        activeChallenge = await fetchChallenge();
      }
      if (!activeChallenge) {
        throw new Error('challenge_unavailable');
      }

      const powNonce = await solveProofOfWork(
        activeChallenge.challenge,
        activeChallenge.difficulty
      );

      const response = await fetch(QUOTE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...sanitizedPayload,
          company_website: honeypot,
          fax_number: honeypotFax,
          turnstileToken: turnstileToken || '',
          challenge: activeChallenge.challenge,
          issuedAt: activeChallenge.issuedAt,
          difficulty: activeChallenge.difficulty,
          sig: activeChallenge.sig,
          powNonce,
          language,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (
        response.status === 400 &&
        (data?.error === 'turnstile_required' || data?.error === 'turnstile_failed')
      ) {
        setTurnstileError(
          data?.error === 'turnstile_required'
            ? t.quote.validation.recaptchaRequired
            : t.quote.validation.recaptchaFailed
        );
        setTurnstileResetKey((k) => k + 1);
        return;
      }

      if (response.status === 400 && (data?.error === 'bot_blocked' || data?.error === 'challenge_expired')) {
        challengeRef.current = null;
        void fetchChallenge();
        setTurnstileResetKey((k) => k + 1);
        setSecurityError(t.quote.validation.botError);
        return;
      }

      if (response.status === 429) {
        if (data?.error === 'cooldown') {
          setSecurityError(t.quote.validation.cooldownError);
        } else if (data?.error === 'duplicate') {
          setSecurityError(t.quote.validation.duplicateError);
        } else {
          setSecurityError(t.quote.validation.hourlyLimitError);
        }
        setTurnstileResetKey((k) => k + 1);
        return;
      }

      if (!response.ok || !data?.ok) {
        throw new Error(data?.error || `HTTP ${response.status}`);
      }

      challengeRef.current = null;
      void fetchChallenge();
      setTurnstileResetKey((k) => k + 1);
      recordQuoteSubmission(sanitizedPayload.email, fingerprint);
      setSubmitState('live-success');
    } catch {
      challengeRef.current = null;
      void fetchChallenge();
      setTurnstileResetKey((k) => k + 1);
      setSubmitState('live-error');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitState('idle');
    setErrors({});
    setHasBannerError(false);
    setSecurityError(null);
    setTurnstileError(undefined);
    setTurnstileResetKey((k) => k + 1);
    formMountedAtRef.current = Date.now();
    challengeRef.current = null;
    void fetchChallenge();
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
    values.companyName.trim() ? `${t.quote.fields.companyName}: ${values.companyName}` : null,
    `${t.quote.fields.email}: ${values.email}`,
    values.phone.trim() ? `${t.quote.fields.phone}: ${values.phone}` : null,
    `${t.quote.fields.serviceType}: ${localizedServiceType}`,
    values.origin.trim() ? `${t.quote.fields.origin}: ${values.origin}` : null,
    values.destination.trim() ? `${t.quote.fields.destination}: ${values.destination}` : null,
    values.cargoWeight.trim() ? `${t.quote.fields.cargoWeight}: ${values.cargoWeight}` : null,
    values.cargoDimensions.trim()
      ? `${t.quote.fields.cargoDimensions}: ${values.cargoDimensions}`
      : null,
    values.additionalDetails.trim()
      ? `${t.quote.fields.additionalDetails}: ${values.additionalDetails.trim()}`
      : null,
  ]
    .filter(Boolean)
    .join('\n');

  const routeLine =
    values.origin.trim() && values.destination.trim()
      ? `${values.origin} → ${values.destination}`
      : values.origin.trim() || values.destination.trim() || '';

  const targetWhatsAppNumber =
    values.serviceType === 'Air Freight'
      ? WHATSAPP_AIR_CARGO
      : WHATSAPP_CONTAINER_WAREHOUSE;

  const whatsAppQuoteHref = `https://wa.me/${targetWhatsAppNumber}?text=${encodeURIComponent(
    formattedSummaryText
  )}`;

  const emailQuoteHref = `mailto:${t.footer.emailValue}?subject=${encodeURIComponent(
    `OVAL GLOBAL — ${localizedServiceType}${routeLine ? ` (${routeLine})` : ''}`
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
          {/* Left Column: Scrubbed Header + Photorealistic 3D Multimodal Hub */}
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
                        {t.quote.fields.email}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-oval-navy">{values.email}</dd>
                    </div>
                    {values.companyName.trim() && (
                      <div>
                        <dt className="font-mono text-[10px] tracking-wider text-oval-muted uppercase">
                          {t.quote.fields.companyName}
                        </dt>
                        <dd className="mt-0.5 font-semibold text-oval-navy">
                          {values.companyName}
                        </dd>
                      </div>
                    )}
                    {values.phone.trim() && (
                      <div>
                        <dt className="font-mono text-[10px] tracking-wider text-oval-muted uppercase">
                          {t.quote.fields.phone}
                        </dt>
                        <dd className="mt-0.5 font-semibold text-oval-navy">{values.phone}</dd>
                      </div>
                    )}
                    <div>
                      <dt className="font-mono text-[10px] tracking-wider text-oval-muted uppercase">
                        {t.quote.fields.serviceType}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-oval-royal">
                        {localizedServiceType}
                      </dd>
                    </div>
                    {routeLine && (
                      <div>
                        <dt className="font-mono text-[10px] tracking-wider text-oval-muted uppercase">
                          {t.quote.fields.origin} → {t.quote.fields.destination}
                        </dt>
                        <dd className="mt-0.5 font-semibold text-oval-navy">{routeLine}</dd>
                      </div>
                    )}
                    {values.cargoWeight.trim() && (
                      <div>
                        <dt className="font-mono text-[10px] tracking-wider text-oval-muted uppercase">
                          {t.quote.fields.cargoWeight}
                        </dt>
                        <dd className="mt-0.5 font-semibold text-oval-navy">
                          {values.cargoWeight}
                        </dd>
                      </div>
                    )}
                    {values.cargoDimensions.trim() && (
                      <div>
                        <dt className="font-mono text-[10px] tracking-wider text-oval-muted uppercase">
                          {t.quote.fields.cargoDimensions}
                        </dt>
                        <dd className="mt-0.5 font-semibold text-oval-navy">
                          {values.cargoDimensions}
                        </dd>
                      </div>
                    )}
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
                  <button
                    type="button"
                    onClick={resetForm}
                    className="focus-ring inline-flex items-center gap-2 rounded-full bg-oval-royal px-7 py-3.5 font-mono text-xs font-semibold tracking-wider text-white uppercase hover:bg-oval-navy"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>{t.quote.responses.resetButton}</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="relative space-y-6">
                {/* Invisible Dual Honeypot Anti-Bot Fields */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                >
                  <label htmlFor="quote-company-website">Website</label>
                  <input
                    id="quote-company-website"
                    name="company_website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                  <label htmlFor="quote-fax-number">Fax</label>
                  <input
                    id="quote-fax-number"
                    name="fax_number"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypotFax}
                    onChange={(e) => setHoneypotFax(e.target.value)}
                  />
                </div>

                <div className="flex items-center justify-between border-b border-oval-navy/10 pb-3">
                  <p className="font-mono text-[11px] font-medium text-oval-muted">
                    {t.quote.validation.requiredNote}
                  </p>
                </div>

                {submitState === 'live-error' && (
                  <div
                    role="alert"
                    className="space-y-3 border border-red-300 bg-red-50 p-4 text-sm text-red-800"
                  >
                    <div className="flex items-start gap-3">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <p className="font-semibold">{t.quote.responses.liveErrorTitle}</p>
                        <p className="mt-0.5 text-xs">{t.quote.responses.liveErrorMessage}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 pl-7">
                      <a
                        href={whatsAppQuoteHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-[#19C450] px-4 py-2 font-mono text-[11px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-[#15A843]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>{t.quote.responses.sendWhatsAppButton}</span>
                      </a>
                      <a
                        href={emailQuoteHref}
                        className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-oval-royal px-4 py-2 font-mono text-[11px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-oval-navy"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>{t.quote.responses.sendEmailButton}</span>
                      </a>
                    </div>
                  </div>
                )}

                {securityError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <span>{securityError}</span>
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
                      {t.quote.fields.fullName} <span className="text-oval-royal">*</span>
                    </label>
                    <input
                      id="quote-fullName"
                      type="text"
                      required
                      maxLength={100}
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
                    <label htmlFor="quote-email" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.email} <span className="text-oval-royal">*</span>
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      required
                      maxLength={150}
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
                    <label htmlFor="quote-companyName" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.companyName}
                    </label>
                    <input
                      id="quote-companyName"
                      type="text"
                      maxLength={120}
                      autoComplete="organization"
                      value={values.companyName}
                      onChange={(e) => handleChange('companyName', e.target.value)}
                      placeholder={t.quote.placeholders.companyName}
                      className={getFieldClass('companyName')}
                    />
                  </div>

                  <div>
                    <label htmlFor="quote-phone" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.phone}
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      maxLength={32}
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
                    {t.quote.fields.serviceType} <span className="text-oval-royal">*</span>
                  </label>
                  <select
                    id="quote-serviceType"
                    required
                    value={values.serviceType}
                    onChange={(e) => handleChange('serviceType', e.target.value)}
                    aria-invalid={Boolean(errors.serviceType)}
                    aria-describedby={errors.serviceType ? 'err-serviceType' : undefined}
                    className={getFieldClass('serviceType')}
                  >
                    <option value="">{t.quote.servicePlaceholder}</option>
                    <option value="Air Freight">{t.quote.serviceOptions.air}</option>
                    <option value="Ocean Freight">{t.quote.serviceOptions.ocean}</option>
                    <option value="Road Freight">{t.quote.serviceOptions.road}</option>
                    <option value="Container Services">{t.quote.serviceOptions.container}</option>
                    <option value="Warehousing">{t.quote.serviceOptions.warehousing}</option>
                    <option value="Other Logistics Services">{t.quote.serviceOptions.other}</option>
                  </select>
                  {getErrorText('serviceType') && (
                    <p id="err-serviceType" className="mt-1 text-xs text-red-600">
                      {getErrorText('serviceType')}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="quote-origin" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.origin}
                    </label>
                    <input
                      id="quote-origin"
                      type="text"
                      maxLength={120}
                      value={values.origin}
                      onChange={(e) => handleChange('origin', e.target.value)}
                      placeholder={t.quote.placeholders.origin}
                      className={getFieldClass('origin')}
                    />
                  </div>

                  <div>
                    <label htmlFor="quote-destination" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.destination}
                    </label>
                    <input
                      id="quote-destination"
                      type="text"
                      maxLength={120}
                      value={values.destination}
                      onChange={(e) => handleChange('destination', e.target.value)}
                      placeholder={t.quote.placeholders.destination}
                      className={getFieldClass('destination')}
                    />
                  </div>

                  <div>
                    <label htmlFor="quote-cargoWeight" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.cargoWeight}
                    </label>
                    <input
                      id="quote-cargoWeight"
                      type="text"
                      maxLength={80}
                      value={values.cargoWeight}
                      onChange={(e) => handleChange('cargoWeight', e.target.value)}
                      placeholder={t.quote.placeholders.cargoWeight}
                      className={getFieldClass('cargoWeight')}
                    />
                  </div>

                  <div>
                    <label htmlFor="quote-cargoDimensions" className="block text-xs font-semibold text-oval-navy">
                      {t.quote.fields.cargoDimensions}
                    </label>
                    <input
                      id="quote-cargoDimensions"
                      type="text"
                      maxLength={80}
                      value={values.cargoDimensions}
                      onChange={(e) => handleChange('cargoDimensions', e.target.value)}
                      placeholder={t.quote.placeholders.cargoDimensions}
                      className={getFieldClass('cargoDimensions')}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="quote-additionalDetails" className="block text-xs font-semibold text-oval-navy">
                    {t.quote.fields.additionalDetails}
                  </label>
                  <textarea
                    id="quote-additionalDetails"
                    rows={4}
                    maxLength={1200}
                    value={values.additionalDetails}
                    onChange={(e) => handleChange('additionalDetails', e.target.value)}
                    placeholder={t.quote.placeholders.additionalDetails}
                    className={getFieldClass('additionalDetails')}
                  />
                </div>

                <TurnstileWidget
                  language={language}
                  resetKey={turnstileResetKey}
                  error={turnstileError}
                  onChange={(token) => {
                    setTurnstileToken(token);
                    if (token && turnstileError) {
                      setTurnstileError(undefined);
                    }
                  }}
                />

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
