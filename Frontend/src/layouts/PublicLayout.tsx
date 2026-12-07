import React, { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Sparkles,
  Menu,
  X,
  ArrowRight,
  ExternalLink,
  GraduationCap,
  Users,
  Award
} from 'lucide-react';
import { BrandLogo } from '../components/navigation/BrandLogo';
import { useLanguage } from '../context/LanguageContext';
import { PUBLIC_LAYOUT_I18N } from '../data/publicI18n';
import { LanguageCode } from '../types';

export const PublicLayout: React.FC = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { currentLanguage, setLanguage } = useLanguage();
  const tLayout = PUBLIC_LAYOUT_I18N[currentLanguage] || PUBLIC_LAYOUT_I18N.en;
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const timers: number[] = [];

    const scrollToHash = () => {
      if (!location.hash) return false;
      const el = document.querySelector(location.hash) as HTMLElement | null;
      if (!el) return false;
      const rectTop = el.getBoundingClientRect().top;
      // Clear sticky 80px header with 16px breathing room
      const targetTop = Math.max(0, window.scrollY + rectTop - 96);
      if (typeof window.scrollTo === 'function') {
        try {
          window.scrollTo({ top: targetTop, behavior: 'smooth' });
        } catch {
          el.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
        }
      }
      return true;
    };

    if (location.hash) {
      scrollToHash();
      // Re-align after route transition (0.32s) & async Home data render settle
      timers.push(window.setTimeout(scrollToHash, 140));
      timers.push(window.setTimeout(scrollToHash, 360));
    } else if (typeof window.scrollTo === 'function') {
      try {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch {
        // Fallback for non-browser test environments
      }
    }
    setMobileMenuOpen(false);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [location.pathname, location.hash]);

  const tNav = {
    en: {
      home: 'Home',
      courses: 'Courses',
      placements: 'Placements',
      about: 'About Us',
      contact: 'Contact',
      demo: 'Book Free Demo',
      login: 'Login',
      batches: 'Classroom & Online Training Batches',
    },
    te: {
      home: 'హోమ్',
      courses: 'కోర్సులు',
      placements: 'ప్లేస్‌మెంట్స్',
      about: 'మా గురించి',
      contact: 'సంప్రదించండి',
      demo: 'ఉచిత డెమో',
      login: 'లాగిన్',
      batches: 'క్లాస్‌రూమ్ & ఆన్‌లైన్ ట్రైనింగ్ బ్యాచ్‌లు',
    },
    ta: {
      home: 'முகப்பு',
      courses: 'படிப்புகள்',
      placements: 'வேலைவாய்ப்புகள்',
      about: 'எங்களை பற்றி',
      contact: 'தொடர்புகொள்ள',
      demo: 'இலவச டெமோ',
      login: 'உள்நுழைய',
      batches: 'வகுப்பறை & இணையவழி பயிற்சி வகுப்புகள்',
    },
    ms: {
      home: 'Laman Utama',
      courses: 'Kursus',
      placements: 'Penempatan',
      about: 'Tentang Kami',
      contact: 'Hubungi Kami',
      demo: 'Tempah Demo',
      login: 'Log Masuk',
      batches: 'Kumpulan Latihan Bilik Darjah & Dalam Talian',
    },
  }[currentLanguage] || {
    home: 'Home',
    courses: 'Courses',
    placements: 'Placements',
    about: 'About Us',
    contact: 'Contact',
    demo: 'Book Free Demo',
    login: 'Login',
    batches: 'Classroom & Online Training Batches',
  };

  const navLinks = [
    { label: tNav.home, path: '/' },
    { label: tNav.courses, path: '/#courses' },
    { label: tNav.placements, path: '/placements' },
    { label: tNav.about, path: '/about' },
    { label: tNav.contact, path: '/contact' },
  ];

  const isNavLinkActive = (path: string) => {
    const isHomeRoute = location.pathname === '/' || location.pathname === '/home';
    if (path === '/') {
      return isHomeRoute && (!location.hash || location.hash === '' || location.hash === '#');
    }
    if (path.startsWith('/#')) {
      return (isHomeRoute && location.hash === path.substring(1)) || location.pathname.startsWith('/courses/');
    }
    if (path === '/placements') {
      return location.pathname === '/placements' || location.pathname === '/success-stories';
    }
    if (path === '/contact') {
      return location.pathname === '/contact' && location.hash !== '#book-demo';
    }
    return location.pathname === path;
  };

  const pageTransitionKey = location.pathname === '/home' ? '/' : location.pathname;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#20242B] font-sans antialiased">
      {/* Top Utility Announcement Bar (NareshIT Style) */}
      <div className="bg-[#111827] text-white text-xs border-b border-gray-800 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left Contact & Location */}
          <div className="flex items-center gap-4 xl:gap-6 min-w-0">
            <a
              href="tel:+919884166198"
              className="flex items-center gap-2 hover:text-[#FF6B6B] transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-[#E52320] shrink-0" />
              <span className="font-semibold">+91 9884166198</span>
            </a>
            <a
              href="mailto:hamotechitsolution@gmail.com"
              className="flex items-center gap-2 hover:text-[#FF6B6B] transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-[#E52320] shrink-0" />
              <span>hamotechitsolution@gmail.com</span>
            </a>
            <span className="text-gray-500 hidden xl:inline">|</span>
            <span className="text-gray-300 hidden xl:inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              {tNav.batches}
            </span>
          </div>

          {/* Right Highlights, Language Switcher & Social Quick Connect */}
          <div className="flex items-center gap-3 xl:gap-4 shrink-0">
            <span className="text-gray-400 text-[11px] font-medium hidden 2xl:inline-flex items-center gap-1.5 whitespace-nowrap">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              {tLayout.establishedNote}
            </span>

            {/* Persistent Top-Bar Language Switcher (md+ tablet & desktop) */}
            <div className="flex items-center bg-gray-800/90 rounded-lg p-0.5 border border-gray-700 text-[11px] font-bold shrink-0">
              {(['en', 'te', 'ta', 'ms'] as LanguageCode[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2 py-0.5 rounded-md transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    currentLanguage === lang
                      ? 'bg-[#E52320] text-white shadow-xs'
                      : 'text-gray-300 hover:text-white hover:bg-gray-700/80'
                  }`}
                >
                  {lang === 'en' ? 'EN' : lang === 'te' ? 'తెలుగు' : lang === 'ta' ? 'தமிழ்' : 'Melayu'}
                </button>
              ))}
            </div>

            <a
              href="https://whatsapp.com/channel/0029Vb9J5H1DDmFcMa5YBh32"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white transition-all text-[11px] font-semibold whitespace-nowrap"
            >
              <span>{tLayout.joinWhatsapp}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Header / Sticky Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB] shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-20 py-2 flex items-center justify-between gap-2 xl:gap-5">
          {/* Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <BrandLogo to="/" size="md" />
          </div>

          {/* Desktop Nav Links with single unified sliding indicator */}
          <LayoutGroup id="public-header-nav">
            <nav className="hidden lg:flex items-center gap-2.5 xl:gap-5 2xl:gap-8 text-[12px] xl:text-[15px] 2xl:text-base font-semibold text-[#4B5563] shrink-0">
              {navLinks.map((link, idx) => {
                const isActive = isNavLinkActive(link.path);
                return (
                  <motion.div
                    key={link.path}
                    className="shrink-0"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.28,
                      delay: idx * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <Link
                      to={link.path}
                      className={`relative inline-block whitespace-nowrap transition-colors py-1.5 hover:text-[#E52320] ${
                        isActive ? 'text-[#E52320]' : 'text-[#4B5563]'
                      }`}
                    >
                      {link.label}
                      {isActive && (
                        <motion.span
                          layoutId="publicHeaderActiveUnderline"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-[#E52320]"
                        />
                      )}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>
          </LayoutGroup>

          {/* Action Buttons: Demo & Login */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <Link
              to="/contact#book-demo"
              className={`px-3 xl:px-3.5 py-2 text-[11px] xl:text-xs font-bold rounded-lg transition border whitespace-nowrap shrink-0 ${
                location.pathname === '/contact' && location.hash === '#book-demo'
                  ? 'bg-[#E52320] text-white border-[#E52320] shadow-xs'
                  : 'text-[#E52320] bg-red-50 hover:bg-red-100 border-red-200'
              }`}
            >
              {tNav.demo}
            </Link>
            <Link
              to="/login"
              className="px-3 xl:px-4 py-2 text-[11px] xl:text-xs font-bold text-white bg-[#E52320] hover:bg-[#C51D1A] rounded-lg transition shadow-sm hover:shadow flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>{tNav.login}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0 hidden xl:block" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-1.5 lg:hidden shrink-0">
            <Link
              to="/contact#book-demo"
              className="px-2.5 py-1.5 text-[10.5px] font-bold text-white bg-[#E52320] rounded-lg sm:hidden whitespace-nowrap"
            >
              {tNav.demo}
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-700 hover:text-[#E52320] rounded-lg hover:bg-gray-100 focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden bg-white border-b border-gray-200 px-6 py-5 shadow-xl space-y-4"
            >
              <div className="flex flex-col space-y-3">
                {navLinks.map((link) => {
                  const isActive = isNavLinkActive(link.path);
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`text-base font-semibold py-1 border-b border-gray-100 transition-colors ${
                        isActive ? 'text-[#E52320] font-bold' : 'text-gray-700 hover:text-[#E52320]'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>

            <div className="flex items-center bg-gray-100 rounded-lg p-0.5 border border-gray-200 text-xs font-bold justify-around">
              {(['en', 'te', 'ta', 'ms'] as LanguageCode[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    setLanguage(lang);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                    currentLanguage === lang
                      ? 'bg-[#E52320] text-white shadow-xs'
                      : 'text-gray-600 hover:text-black'
                  }`}
                >
                  {lang === 'en' ? 'EN' : lang === 'te' ? 'తెలుగు' : lang === 'ta' ? 'தமிழ்' : 'Melayu'}
                </button>
              ))}
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              <a
                href="tel:+919884166198"
                className="flex items-center gap-2 text-xs font-semibold text-gray-700 bg-gray-50 p-2.5 rounded-lg border border-gray-200"
              >
                <Phone className="w-4 h-4 text-[#E52320]" />
                <span>{tLayout.callPrefix}: +91 9884166198</span>
              </a>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/contact#book-demo"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-2 py-2.5 text-xs font-semibold text-gray-700 border border-gray-300 rounded-lg flex items-center justify-center"
                >
                  {tNav.demo}
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-2 py-2.5 text-xs font-bold text-white bg-[#E52320] rounded-lg flex items-center justify-center"
                >
                  {tNav.login}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </header>

      {/* Main Page Content with single unified entrance animation */}
      <main className="flex-1 overflow-x-clip">
        <motion.div
          key={pageTransitionKey}
          data-testid="public-page-transition"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>

      {/* Comprehensive NareshIT-Style Footer */}
      <footer className="bg-[#111827] text-gray-300 pt-16 pb-8 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-gray-800">
            {/* Col 1: Institute About & Socials (Span 2) */}
            <div className="lg:col-span-2 space-y-5">
              <div className="flex items-center gap-3">
                <div className="p-1 bg-white rounded-lg inline-block">
                  <img
                    src="/assets/hamotech-logo.webp"
                    alt="Hamotech IT Solutions"
                    className="w-8 h-8 object-contain"
                  />
                </div>
                <div>
                  <span className="text-xl font-black text-white tracking-tight">HAMOTECH</span>
                  <span className="ml-1.5 bg-[#E52320] text-white text-[10px] font-black px-1.5 py-0.5 rounded tracking-wide uppercase">
                    IT SOLUTIONS
                  </span>
                </div>
              </div>

              <p className="text-sm text-gray-400 leading-relaxed max-w-md">
                {tLayout.footerBio}
              </p>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-800/80 border border-gray-700 text-xs text-amber-400 font-semibold">
                <Award className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{tLayout.footerLegacyBadge}</span>
              </div>

              {/* Social Media Links with Official Brand SVGs */}
              <div className="pt-2">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                  {tLayout.socialHeading}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {/* Instagram */}
                  <a
                    href="https://www.instagram.com/hamotechitsolutions"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Follow Hamotech on Instagram"
                    className="w-10 h-10 rounded-xl bg-gray-800 hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] text-gray-300 hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm group border border-gray-700"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </a>

                  {/* WhatsApp Channel */}
                  <a
                    href="https://whatsapp.com/channel/0029Vb9J5H1DDmFcMa5YBh32"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Join Hamotech WhatsApp Channel"
                    className="w-10 h-10 rounded-xl bg-gray-800 hover:bg-[#25D366] text-gray-300 hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm border border-gray-700"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                    </svg>
                  </a>

                  {/* LinkedIn */}
                  <a
                    href="https://www.linkedin.com/in/hamo-tech-it-solutions"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Connect on LinkedIn"
                    className="w-10 h-10 rounded-xl bg-gray-800 hover:bg-[#0A66C2] text-gray-300 hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm border border-gray-700"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                    </svg>
                  </a>

                  {/* YouTube */}
                  <a
                    href="http://www.youtube.com/@HamoTechITSolutions"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Subscribe to YouTube Channel"
                    className="w-10 h-10 rounded-xl bg-gray-800 hover:bg-[#FF0000] text-gray-300 hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm border border-gray-700"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                  </a>

                  {/* Facebook */}
                  <a
                    href="https://www.facebook.com/profile.php?id=61581877986021"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Follow on Facebook"
                    className="w-10 h-10 rounded-xl bg-gray-800 hover:bg-[#1877F2] text-gray-300 hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm border border-gray-700"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            {/* Col 2: Popular Courses */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white tracking-wider uppercase border-l-2 border-[#E52320] pl-3">
                {tLayout.popularCoursesTitle}
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-400">
                <li>
                  <Link to="/courses/full-stack-development" className="hover:text-white transition">
                    {tLayout.popularCourseLinks.mern}
                  </Link>
                </li>
                <li>
                  <Link to="/courses/python-programming" className="hover:text-white transition">
                    {tLayout.popularCourseLinks.python}
                  </Link>
                </li>
                <li>
                  <Link to="/courses/java-programming" className="hover:text-white transition">
                    {tLayout.popularCourseLinks.java}
                  </Link>
                </li>
                <li>
                  <Link to="/courses/software-testing" className="hover:text-white transition">
                    {tLayout.popularCourseLinks.testing}
                  </Link>
                </li>
                <li>
                  <Link to="/#courses" className="hover:text-white transition">
                    {tLayout.popularCourseLinks.cloud}
                  </Link>
                </li>
                <li>
                  <Link to="/#courses" className="hover:text-white transition">
                    {tLayout.popularCourseLinks.dataAi}
                  </Link>
                </li>
                <li>
                  <Link to="/#courses" className="hover:text-white transition">
                    {tLayout.popularCourseLinks.nonTech}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Quick Links */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white tracking-wider uppercase border-l-2 border-[#E52320] pl-3">
                {tLayout.quickNavTitle}
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-400">
                <li>
                  <Link to="/" className="hover:text-white transition">
                    {tLayout.quickNavLinks.home}
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white transition font-medium text-gray-300">
                    {tLayout.quickNavLinks.aboutStory}
                  </Link>
                </li>
                <li>
                  <Link to="/#courses" className="hover:text-white transition">
                    {tLayout.quickNavLinks.exploreAll}
                  </Link>
                </li>
                <li>
                  <Link to="/placements" className="hover:text-white transition">
                    {tLayout.quickNavLinks.placementCell}
                  </Link>
                </li>
                <li>
                  <Link to="/success-stories" className="hover:text-white transition">
                    {tLayout.quickNavLinks.successStories}
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition">
                    {tLayout.quickNavLinks.counselingDesk}
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-white transition">
                    {tLayout.quickNavLinks.studentPortal}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 4: Contact & Location Details */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white tracking-wider uppercase border-l-2 border-[#E52320] pl-3">
                {tLayout.contactLocationTitle}
              </h4>
              <ul className="space-y-3.5 text-xs text-gray-400">
                <li className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#E52320] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-gray-400 text-[10px] uppercase font-bold">{tLayout.callCounseling}</span>
                    <a href="tel:+919884166198" className="text-white hover:text-[#FF6B6B] font-semibold text-sm">
                      +91 9884166198
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#E52320] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-gray-400 text-[10px] uppercase font-bold">{tLayout.admissionsEmail}</span>
                    <a href="mailto:hamotechitsolution@gmail.com" className="text-white hover:text-[#FF6B6B] break-all">
                      hamotechitsolution@gmail.com
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#E52320] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-gray-400 text-[10px] uppercase font-bold">{tLayout.trainingCenter}</span>
                    <p className="text-gray-300 leading-relaxed">
                      {tLayout.centerAddress}
                    </p>
                    <a
                      href="https://maps.app.goo.gl/gFyQ6qD1h1Egod1N6"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#E52320] hover:text-[#FF6B6B]"
                    >
                      <span>{tLayout.viewGoogleMaps}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3 pt-1 border-t border-gray-800">
                  <Clock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[11px] text-gray-300 font-medium block">
                      {tLayout.hoursMain}
                    </span>
                    <span className="text-[10px] text-gray-500">{tLayout.hoursSun}</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright Strip */}
          <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-center sm:text-left">
              <p>
                &copy; 2015 – {new Date().getFullYear()} <strong>Hamotech IT Solutions</strong>. {tLayout.allRightsReserved}
              </p>
              <span className="hidden sm:inline">&bull;</span>
              <p>{tLayout.footerBottomTagline}</p>
            </div>
            <div className="flex items-center gap-6">
              <Link to="/about" className="hover:text-gray-400 transition">{tLayout.footerAbout}</Link>
              <Link to="/contact" className="hover:text-gray-400 transition">{tLayout.footerContact}</Link>
              <a
                href="https://maps.app.goo.gl/gFyQ6qD1h1Egod1N6"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-400 transition"
              >
                {tLayout.footerMap}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
