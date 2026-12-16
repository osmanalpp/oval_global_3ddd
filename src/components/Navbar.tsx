import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';

export const Navbar: React.FC = () => {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const navItems = [
    { id: 'home', label: t.nav.home, href: '#home' },
    { id: 'about', label: t.nav.about, href: '#about' },
    { id: 'services', label: t.nav.services, href: '#services' },
    { id: 'network', label: t.nav.network, href: '#network' },
    { id: 'contact', label: t.nav.contact, href: '#contact' },
  ];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);

      const ids = ['home', 'services', 'network', 'about', 'quote', 'contact'];
      let current = 'home';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 180) {
          current = id === 'quote' ? 'contact' : id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[140] focus:bg-oval-navy focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        {t.nav.skipToContent}
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-oval-navy/10 bg-white/95 shadow-[0_10px_35px_rgba(0,43,91,0.08)] backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-2 px-4 sm:h-20 sm:px-10 lg:px-14">
          {/* Left: Official OVAL GLOBAL LOJİSTİK Brand Logo */}
          <a
            href="#home"
            className="focus-ring group flex min-w-0 items-center"
            aria-label="OVAL GLOBAL LOJİSTİK Home"
          >
            <img
              src="/images/oval-logo.jpg"
              alt="OVAL GLOBAL LOJİSTİK"
              className="h-10 w-auto max-w-[165px] object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.02] sm:h-12 sm:max-w-[215px]"
            />
          </a>

          {/* Center: Swiss Editorial Navigation Links with Sweep Underlines */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-9 lg:flex">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`focus-ring hover-sweep relative py-1 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                    isActive ? 'text-oval-royal' : 'text-oval-navy/80 hover:text-oval-royal'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-dot"
                      className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-oval-royal"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right: Language Switcher + Pill Quote CTA */}
          <div className="hidden items-center gap-4 lg:flex">
            <LanguageSwitcher />
            <a
              href="#quote"
              data-cursor="QUOTE"
              className="focus-ring group inline-flex items-center gap-2 rounded-full bg-oval-navy px-6 py-2.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition-all duration-300 hover:bg-oval-royal"
            >
              <span>{t.nav.getQuote}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>

          {/* Mobile Controls */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <LanguageSwitcher compact />
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
              className="focus-ring flex h-9 w-9 items-center justify-center rounded-full border border-oval-navy/15 bg-white text-oval-navy sm:h-10 sm:w-10"
            >
              {mobileOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Animated Mobile Navigation Curtain */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-16 z-40 border-b border-oval-navy/10 bg-white px-6 pb-8 pt-6 shadow-2xl sm:top-20 lg:hidden"
            role="dialog"
            aria-label="Mobile navigation"
          >
            <nav className="flex flex-col divide-y divide-oval-navy/10">
              {navItems.map((item, idx) => (
                <motion.a
                  key={item.id}
                  href={item.href}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => setMobileOpen(false)}
                  className={`focus-ring py-4 font-display text-2xl font-bold tracking-tight ${
                    activeSection === item.id ? 'text-oval-royal' : 'text-oval-navy'
                  }`}
                >
                  {item.label}
                </motion.a>
              ))}
            </nav>

            <a
              href="#quote"
              onClick={() => setMobileOpen(false)}
              className="focus-ring mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-oval-royal px-6 py-4 font-mono text-xs font-semibold tracking-[0.16em] text-white uppercase"
            >
              <span>{t.nav.getQuote}</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
