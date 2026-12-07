import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';
import { ABOUT_I18N } from '../../data/publicI18n';
import {
  GraduationCap,
  Briefcase,
  Users,
  Award,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Clock,
  Laptop,
  Building2,
  ArrowRight,
  Phone,
  Mail,
  Compass,
  Target,
  ShieldCheck,
  Code2
} from 'lucide-react';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const AboutPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { currentLanguage } = useLanguage();
  const ta = ABOUT_I18N[currentLanguage] || ABOUT_I18N.en;

  const cardEnterProps = (delay = 0) => ({
    initial: prefersReducedMotion ? false : { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.1 },
    transition: { duration: 0.42, delay, ease: EASE_OUT_EXPO },
  });

  return (
    <div className="space-y-16 py-10 pb-20">
      {/* 1. Hero Header Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
          className="bg-gradient-to-br from-white via-white to-red-50/40 rounded-3xl p-8 sm:p-12 lg:p-16 border border-[#E5E7EB] shadow-sm relative overflow-hidden"
        >
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-100/40 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-rose-100/30 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-3xl space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF1F1] border border-[#FEE2E2] text-[#E52320] text-xs font-bold tracking-wide uppercase">
              <span className="w-2 h-2 rounded-full bg-[#E52320] animate-pulse" />
              {ta.badge}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-black text-[#111827] tracking-tight leading-tight break-words">
              {ta.titleLine1}<br />
              <span className="bg-gradient-to-r from-[#E52320] to-[#FF4B47] bg-clip-text text-transparent">
                {ta.titleLine2}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed">
              {ta.heroIntro}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/#courses"
                className="px-6 py-3.5 bg-[#E52320] hover:bg-[#C51D1A] text-white text-sm font-bold rounded-xl shadow-md shadow-red-500/20 hover:shadow-lg hover:shadow-red-500/30 transition-all flex items-center gap-2 group"
              >
                <span>{ta.exploreCta}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/contact#book-demo"
                className="px-6 py-3.5 bg-white border border-[#D1D5DB] text-[#374151] hover:border-[#9CA3AF] hover:bg-gray-50 text-sm font-semibold rounded-xl transition shadow-sm"
              >
                {ta.demoCta}
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 2. Key Trust Statistics Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.08, ease: EASE_OUT_EXPO }}
          className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E5E7EB] shadow-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 lg:divide-x divide-gray-100">
            <motion.div whileHover={{ y: -2 }} className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center border border-red-100 shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <span className="text-2xl sm:text-3xl font-black text-[#111827] block">1,000+</span>
                <span className="text-xs text-gray-500 font-medium">{ta.stat1Label}</span>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="flex items-center gap-4 lg:pl-6 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <span className="text-2xl sm:text-3xl font-black text-[#111827] block">{ta.stat2Value}</span>
                <span className="text-xs text-gray-500 font-medium">{ta.stat2Label}</span>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="flex items-center gap-4 lg:pl-6 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <span className="text-2xl sm:text-3xl font-black text-[#111827] block">50+</span>
                <span className="text-xs text-gray-500 font-medium">{ta.stat3Label}</span>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="flex items-center gap-4 lg:pl-6 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-black text-[#111827] block">₹12 LPA</span>
                <span className="text-xs text-gray-500 font-medium">{ta.stat4Label}</span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* 3. Who We Train - 3 Dedicated Career Tracks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <motion.div {...cardEnterProps(0)} className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E52320]">
            {ta.coreAudiencesBadge}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
            {ta.tracksTitle}
          </h2>
          <p className="text-sm text-gray-600">
            {ta.tracksSubtitle}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: Fresh Graduates */}
          <motion.div
            {...cardEnterProps(0.04)}
            whileHover={{ y: -4 }}
            className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm hover:shadow-xl hover:border-red-200 transition-all duration-300 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#111827]">{ta.tracks[0].title}</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                {ta.tracks[0].desc}
              </p>
              <ul className="space-y-2 text-xs text-gray-600 pt-2">
                {ta.tracks[0].bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-6 mt-6 border-t border-gray-100">
              <span className="text-xs font-bold text-blue-600">{ta.tracks[0].footer}</span>
            </div>
          </motion.div>

          {/* Card 2: Working Professionals */}
          <motion.div
            {...cardEnterProps(0.1)}
            whileHover={{ y: -4 }}
            className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm hover:shadow-xl hover:border-red-200 transition-all duration-300 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#111827]">{ta.tracks[1].title}</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                {ta.tracks[1].desc}
              </p>
              <ul className="space-y-2 text-xs text-gray-600 pt-2">
                {ta.tracks[1].bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-6 mt-6 border-t border-gray-100">
              <span className="text-xs font-bold text-purple-600">{ta.tracks[1].footer}</span>
            </div>
          </motion.div>

          {/* Card 3: Non-Tech Students Switching to IT */}
          <motion.div
            {...cardEnterProps(0.16)}
            whileHover={{ y: -4 }}
            className="bg-white rounded-3xl p-8 border-2 border-red-200 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 bg-[#E52320] text-white text-[10px] font-black uppercase px-3 py-1 rounded-bl-xl">
              {ta.specialityTrack}
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#E52320] flex items-center justify-center">
                <Code2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#111827]">{ta.tracks[2].title}</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                {ta.tracks[2].desc}
              </p>
              <ul className="space-y-2 text-xs text-gray-600 pt-2">
                {ta.tracks[2].bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-6 mt-6 border-t border-gray-100">
              <span className="text-xs font-bold text-[#E52320]">{ta.tracks[2].footer}</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. Our Story & Milestones (2015 to Present) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          {...cardEnterProps(0)}
          className="bg-gray-900 text-white rounded-3xl p-8 sm:p-12 lg:p-16 relative overflow-hidden"
        >
          <div className="absolute right-0 top-0 w-96 h-full bg-gradient-to-l from-red-600/10 to-transparent pointer-events-none" />

          <div className="space-y-8 relative z-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#FF6B6B] block mb-1">
                {ta.journeyBadge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black">
                {ta.journeyTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-4">
              {ta.milestones.map((m, idx) => {
                const colors = ['text-[#FF6B6B]', 'text-amber-400', 'text-emerald-400', 'text-blue-400'];
                return (
                  <motion.div
                    key={m.year}
                    {...cardEnterProps(0.03 + idx * 0.05)}
                    whileHover={{ y: -3 }}
                    className="bg-gray-800/80 p-6 rounded-2xl border border-gray-700/80 space-y-3"
                  >
                    <span className={`text-2xl font-black ${colors[idx] || 'text-white'}`}>{m.year}</span>
                    <h4 className="font-bold text-sm text-white">{m.title}</h4>
                    <p className="text-xs text-gray-400 leading-relaxed">{m.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </section>

      {/* 5. The Hamotech 6-Pillar Training System */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <motion.div {...cardEnterProps(0)} className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E52320]">
            {ta.edgeBadge}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
            {ta.edgeTitle}
          </h2>
          <p className="text-sm text-gray-600">
            {ta.edgeSubtitle}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ta.pillars.map((pillar, idx) => (
            <motion.div
              key={pillar.num}
              {...cardEnterProps(0.03 + idx * 0.03)}
              whileHover={{ y: -3 }}
              className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold">
                {pillar.num}
              </div>
              <h4 className="font-bold text-base text-gray-900">{pillar.title}</h4>
              <p className="text-xs text-gray-600 leading-relaxed">{pillar.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 6. Mission, Vision, and Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div {...cardEnterProps(0.04)} whileHover={{ y: -3 }} className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#E52320] flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">{ta.missionTitle}</h3>
            <p className="text-xs text-gray-600 leading-relaxed">{ta.missionDesc}</p>
          </motion.div>

          <motion.div {...cardEnterProps(0.1)} whileHover={{ y: -3 }} className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">{ta.visionTitle}</h3>
            <p className="text-xs text-gray-600 leading-relaxed">{ta.visionDesc}</p>
          </motion.div>

          <motion.div {...cardEnterProps(0.16)} whileHover={{ y: -3 }} className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">{ta.valuesTitle}</h3>
            <p className="text-xs text-gray-600 leading-relaxed">{ta.valuesDesc}</p>
          </motion.div>
        </div>
      </section>

      {/* 7. Call To Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          {...cardEnterProps(0.04)}
          className="bg-gradient-to-r from-[#E52320] to-[#B91C1C] rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8"
        >
          <div className="space-y-3 text-center md:text-left">
            <span className="text-xs font-bold uppercase tracking-wider bg-white/20 text-white px-3 py-1 rounded-full">
              {ta.ctaBadge}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black">
              {ta.ctaTitle}
            </h3>
            <p className="text-sm text-red-100 max-w-xl">
              {ta.ctaDesc}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <a
              href="tel:+919884166198"
              className="px-6 py-3.5 bg-white text-[#E52320] font-bold text-sm rounded-xl hover:bg-gray-100 transition shadow flex items-center gap-2"
            >
              <Phone className="w-4 h-4 text-[#E52320]" />
              <span>{ta.ctaCall}</span>
            </a>
            <Link
              to="/contact#book-demo"
              className="px-6 py-3.5 bg-red-950/40 hover:bg-red-950/60 border border-white/30 text-white font-semibold text-sm rounded-xl transition"
            >
              {ta.ctaDemo}
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
};
