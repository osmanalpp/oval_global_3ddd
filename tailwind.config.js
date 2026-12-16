/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'oval-navy': '#002B5B',
        'oval-royal': '#0057FF',
        'oval-sky': '#38BDF8',
        'oval-ice': '#EAF2FF',
        'oval-white': '#FFFFFF',
        'oval-muted': '#64748B',
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Manrope"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '-0.035em',
        eyebrow: '0.2em',
      },
      backgroundImage: {
        'architectural-grid':
          'linear-gradient(to right, rgba(0, 43, 91, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 43, 91, 0.045) 1px, transparent 1px)',
        'architectural-grid-dark':
          'linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid-64': '64px 64px',
        'grid-48': '48px 48px',
      },
    },
  },
  plugins: [],
};
