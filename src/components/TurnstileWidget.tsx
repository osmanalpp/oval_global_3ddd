import React, { useEffect, useRef } from 'react';

export const TURNSTILE_SITE_KEY: string =
  import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() || '';

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: 'light' | 'dark' | 'auto';
      language?: string;
      size?: 'normal' | 'flexible' | 'compact';
      callback?: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: () => void;
    }
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
    __ovalTurnstileCallbacks?: Array<() => void>;
    __ovalTurnstileOnLoad?: () => void;
  }
}

function loadTurnstileScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.turnstile?.render) {
      resolve();
      return;
    }

    window.__ovalTurnstileCallbacks = window.__ovalTurnstileCallbacks || [];
    window.__ovalTurnstileCallbacks.push(resolve);

    window.__ovalTurnstileOnLoad = () => {
      const cbs = window.__ovalTurnstileCallbacks || [];
      window.__ovalTurnstileCallbacks = [];
      cbs.forEach((fn) => fn());
    };

    if (document.getElementById('oval-turnstile-script')) {
      return;
    }

    const script = document.createElement('script');
    script.id = 'oval-turnstile-script';
    script.src =
      'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__ovalTurnstileOnLoad';
    script.async = true;
    script.defer = true;
    script.onerror = () => reject(new Error('Failed to load Cloudflare Turnstile'));
    document.head.appendChild(script);
  });
}

interface TurnstileWidgetProps {
  language: 'tr' | 'en' | 'fr';
  resetKey: number;
  error?: string;
  onChange: (token: string | null) => void;
}

export const TurnstileWidget: React.FC<TurnstileWidgetProps> = ({
  language,
  resetKey,
  error,
  onChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;
    let cancelled = false;

    loadTurnstileScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.turnstile) return;

        if (widgetIdRef.current !== null) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch {
            // ignore
          }
          widgetIdRef.current = null;
        }

        containerRef.current.innerHTML = '';
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: 'light',
          language,
          size: 'flexible',
          callback: (token: string) => onChangeRef.current(token),
          'expired-callback': () => onChangeRef.current(null),
          'error-callback': () => onChangeRef.current(null),
        });
      })
      .catch(() => {
        // Script blocked or offline; handled cleanly on submit
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== null && window.turnstile?.remove) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, [language]);

  useEffect(() => {
    if (resetKey === 0) return;
    if (widgetIdRef.current !== null && window.turnstile?.reset) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // ignore
      }
    }
    onChangeRef.current(null);
  }, [resetKey]);

  if (!TURNSTILE_SITE_KEY) {
    return null;
  }

  return (
    <div className="pt-1">
      <div ref={containerRef} className="min-h-[65px]" />
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};
