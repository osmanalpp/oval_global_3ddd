import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Language } from '../i18n/translations';

interface LanguageSwitcherProps {
  compact?: boolean;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'tr', label: 'TR' },
  { code: 'fr', label: 'FR' },
];

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ compact = false }) => {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      className="inline-flex items-center border border-oval-navy/15 bg-white/90 p-0.5 text-xs font-semibold"
      role="group"
      aria-label="Language selection"
    >
      {LANGUAGES.map((item) => (
        <button
          key={item.code}
          type="button"
          onClick={() => setLanguage(item.code)}
          aria-pressed={language === item.code}
          className={`focus-ring transition-colors ${
            language === item.code
              ? 'bg-oval-navy text-white'
              : 'text-oval-muted hover:text-oval-navy'
          } ${compact ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1'}`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};
