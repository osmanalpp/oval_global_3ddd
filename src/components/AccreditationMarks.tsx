import React from 'react';

/**
 * Crisp Retina SVG emblem faithful to the IATA Accredited Agent winged globe mark.
 */
export const IataBadgeMark: React.FC<{ className?: string; tone?: 'color' | 'light' }> = ({
  className = 'h-12 w-auto',
  tone = 'color',
}) => {
  const primary = tone === 'light' ? '#FFFFFF' : '#002B5B';
  const accent = tone === 'light' ? '#38BDF8' : '#0057FF';

  return (
    <svg viewBox="0 0 120 76" fill="none" className={className} aria-hidden="true">
      {/* Central Meridian Globe */}
      <circle cx="60" cy="24" r="15" stroke={accent} strokeWidth="2.2" />
      <ellipse cx="60" cy="24" rx="7.5" ry="15" stroke={accent} strokeWidth="1.8" />
      <line x1="60" y1="9" x2="60" y2="39" stroke={accent} strokeWidth="1.6" />
      <line x1="45" y1="24" x2="75" y2="24" stroke={accent} strokeWidth="1.8" />
      <path d="M47 17.5C53 19.5 67 19.5 73 17.5" stroke={accent} strokeWidth="1.5" />
      <path d="M47 30.5C53 28.5 67 28.5 73 30.5" stroke={accent} strokeWidth="1.5" />

      {/* Left Aviation Wing */}
      <path
        d="M14 25H42L39.5 29.5H19.5L14 25ZM21 32H41.5L39 36.2H25.5L21 32ZM28 38.5H42.5L40.5 42.2H32L28 38.5Z"
        fill={accent}
      />
      {/* Right Aviation Wing */}
      <path
        d="M106 25H78L80.5 29.5H100.5L106 25ZM99 32H78.5L81 36.2H94.5L99 32ZM92 38.5H77.5L79.5 42.2H88L92 38.5Z"
        fill={accent}
      />

      {/* Bold IATA Wordmark */}
      <text
        x="60"
        y="68"
        textAnchor="middle"
        fill={primary}
        fontFamily='"Space Grotesk", Arial, sans-serif'
        fontWeight="800"
        fontStyle="italic"
        fontSize="24"
        letterSpacing="2.5"
      >
        IATA
      </text>
    </svg>
  );
};

/**
 * Crisp Retina SVG emblem faithful to the Turkish TİO (Taşıma İşleri Organizatörlüğü)
 * red meridian globe + crescent & star authorization mark.
 */
export const TioBadgeMark: React.FC<{ className?: string; tone?: 'color' | 'light' }> = ({
  className = 'h-12 w-auto',
  tone = 'color',
}) => {
  const red = tone === 'light' ? '#F87171' : '#DC2626';
  const textCol = tone === 'light' ? '#FFFFFF' : '#DC2626';

  return (
    <svg viewBox="0 0 110 80" fill="none" className={className} aria-hidden="true">
      {/* Globe Meridian Arcs */}
      <path
        d="M55 8C37 8 24 20 24 35C24 50 37 61 55 61C71 61 83 51 85 38"
        stroke={red}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M55 8C44 14 39 24 39 35C39 46 44 55 55 61"
        stroke={red}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M27 24C40 27 52 27 62 25" stroke={red} strokeWidth="2.3" strokeLinecap="round" />
      <path d="M24 36C38 40 56 41 72 38" stroke={red} strokeWidth="2.6" strokeLinecap="round" />
      <path
        d="M17 31C18 46 39 54 63 51C76 49 87 44 94 37"
        stroke={red}
        strokeWidth="3.6"
        strokeLinecap="round"
      />

      {/* Turkish Crescent & Star inside upper-right quadrant */}
      <path
        d="M74 17.5C69.2 17.5 65.4 21.3 65.4 26C65.4 30.7 69.2 34.5 74 34.5C76.5 34.5 78.7 33.4 80.2 31.7C78.9 32.5 77.4 32.9 75.8 32.9C71.9 32.9 68.8 29.8 68.8 26C68.8 22.2 71.9 19.1 75.8 19.1C77.4 19.1 78.9 19.5 80.2 20.3C78.7 18.6 76.5 17.5 74 17.5Z"
        fill={red}
      />
      <polygon
        points="82.5,22.5 83.6,25 86.2,25.2 84.2,26.9 84.8,29.5 82.5,28.1 80.2,29.5 80.8,26.9 78.8,25.2 81.4,25"
        fill={red}
      />

      {/* TİO Wordmark */}
      <text
        x="55"
        y="76"
        textAnchor="middle"
        fill={textCol}
        fontFamily='"Space Grotesk", Arial, sans-serif'
        fontWeight="800"
        fontSize="16"
        letterSpacing="2"
      >
        TİO
      </text>
    </svg>
  );
};
