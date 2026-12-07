import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ExternalLink,
  MessageSquare,
  CheckCircle2,
  Sparkles,
  Send,
  Navigation
} from 'lucide-react';
import { publicService, ContactPageData } from '../../services/publicService';
import { useLanguage } from '../../context/LanguageContext';
import { CONTACT_I18N } from '../../data/publicI18n';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ContactPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { currentLanguage } = useLanguage();
  const tc = CONTACT_I18N[currentLanguage] || CONTACT_I18N.en;
  const location = useLocation();
  const nameInputRef = useRef<HTMLInputElement>(null);
  const isDemoFocused = location.hash === '#book-demo';
  const [data, setData] = useState<ContactPageData | null>(null);
  const [loading, setLoading] = useState(true);

  // Form State
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [courseInterested, setCourseInterested] = useState('Full Stack Development');
  const [message, setMessage] = useState('');

  // Submission Status
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const MAP_URL = "https://maps.app.goo.gl/gFyQ6qD1h1Egod1N6";
  const PHONE_NUMBER = "+91 9884166198";
  const EMAIL_ADDRESS = "hamotechitsolution@gmail.com";

  useEffect(() => {
    publicService.getContactInfo()
      .then((res) => {
        setData(res);
        if (res.courses_options && res.courses_options.length > 0) {
          setCourseInterested(res.courses_options[0].title);
        }
      })
      .catch((err) => console.error("Failed to load contact info", err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (location.hash !== '#book-demo') return;
    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 380);
    return () => window.clearTimeout(focusTimer);
  }, [location.hash]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!name.trim()) {
      setErrorMessage(tc.nameRequiredError);
      return;
    }
    if (!mobile.trim() || mobile.length < 10) {
      setErrorMessage(tc.mobileInvalidError);
      return;
    }

    setSubmitting(true);
    try {
      const response = await publicService.submitEnquiry({
        name,
        mobile,
        course_interested: courseInterested,
        message,
      });
      setSuccessMessage(response.message || tc.submitSuccessDefault);
      setName('');
      setMobile('');
      setMessage('');
    } catch (err: any) {
      setErrorMessage(err.response?.data?.mobile?.[0] || tc.submitErrorDefault);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Page Header */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
        className="space-y-3"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[#E52320] text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{tc.badge}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111827] tracking-tight">
          {tc.pageTitle}
        </h1>
        <p className="text-sm sm:text-base text-[#6B7280] max-w-2xl">
          {tc.pageSubtitle}
        </p>
      </motion.div>

      {/* Quick Contact Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Phone */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -3 }}
          transition={{ duration: 0.4, delay: 0.05, ease: EASE_OUT_EXPO }}
          className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs hover:border-red-200 transition-all space-y-3"
        >
          <div className="w-11 h-11 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-gray-500 tracking-wider block">{tc.callDirectlyLabel}</span>
            <a href="tel:+919884166198" className="text-base font-extrabold text-[#111827] hover:text-[#E52320] transition">
              {PHONE_NUMBER}
            </a>
          </div>
          <p className="text-[11px] text-gray-500">{tc.callHours}</p>
        </motion.div>

        {/* Card 2: Email */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -3 }}
          transition={{ duration: 0.4, delay: 0.1, ease: EASE_OUT_EXPO }}
          className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs hover:border-red-200 transition-all space-y-3"
        >
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-gray-500 tracking-wider block">{tc.emailInquiriesLabel}</span>
            <a href={`mailto:${EMAIL_ADDRESS}`} className="text-xs font-bold text-[#111827] hover:text-blue-600 transition break-all">
              {EMAIL_ADDRESS}
            </a>
          </div>
          <p className="text-[11px] text-gray-500">{tc.emailReply}</p>
        </motion.div>

        {/* Card 3: WhatsApp Channel */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -3 }}
          transition={{ duration: 0.4, delay: 0.15, ease: EASE_OUT_EXPO }}
          className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs hover:border-emerald-200 transition-all space-y-3"
        >
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#25D366] flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-gray-500 tracking-wider block">{tc.whatsappLabel}</span>
            <a
              href="https://whatsapp.com/channel/0029Vb9J5H1DDmFcMa5YBh32"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-emerald-600 hover:underline inline-flex items-center gap-1"
            >
              <span>{tc.joinChannel}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <p className="text-[11px] text-gray-500">{tc.whatsappDesc}</p>
        </motion.div>

        {/* Card 4: Location Pin */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -3 }}
          transition={{ duration: 0.4, delay: 0.2, ease: EASE_OUT_EXPO }}
          className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs hover:border-red-200 transition-all space-y-3"
        >
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-gray-500 tracking-wider block">{tc.locationLabel}</span>
            <a
              href={MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-purple-600 hover:underline inline-flex items-center gap-1"
            >
              <span>{tc.locationCity}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <p className="text-[11px] text-gray-500">{tc.locationRoad}</p>
        </motion.div>
      </div>

      {/* Grid: Form (Left 7 Cols) + Map & Visit Us (Right 5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Send Enquiry / Book Demo Form */}
        <motion.div
          id="book-demo"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: isDemoFocused ? 0.04 : 0.16, ease: EASE_OUT_EXPO }}
          className={`lg:col-span-7 bg-white rounded-3xl p-8 sm:p-10 border shadow-sm space-y-6 scroll-mt-24 transition-shadow ${
            isDemoFocused
              ? 'border-[#E52320]/40 ring-2 ring-[#E52320]/20 shadow-md'
              : 'border-[#E5E7EB]'
          }`}
        >
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-[#111827]">
              {tc.formTitle}
            </h2>
            <p className="text-xs text-gray-500">
              {tc.formSubtitle}
            </p>
          </div>

          {successMessage && (
            <div className="p-4 bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl text-xs font-semibold text-[#065F46] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-xs font-semibold text-[#991B1B]">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1.5 uppercase tracking-wider">
                  {tc.fullNameLabel} <span className="text-[#E52320]">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={tc.fullNamePlaceholder}
                  required
                  className="w-full px-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-sm focus:outline-none focus:border-[#E52320] focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1.5 uppercase tracking-wider">
                  {tc.mobileLabel} <span className="text-[#E52320]">*</span>
                </label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="e.g. 9884166198"
                  required
                  className="w-full px-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-sm focus:outline-none focus:border-[#E52320] focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#374151] mb-1.5 uppercase tracking-wider">
                {tc.courseLabel}
              </label>
              <select
                value={courseInterested}
                onChange={(e) => setCourseInterested(e.target.value)}
                className="w-full px-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-sm focus:outline-none focus:border-[#E52320] focus:bg-white transition"
              >
                {data?.courses_options && data.courses_options.length > 0 ? (
                  data.courses_options.map((c) => (
                    <option key={c.id} value={c.title}>
                      {c.title}
                    </option>
                  ))
                ) : (
                  tc.fallbackCourseOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#374151] mb-1.5 uppercase tracking-wider">
                {tc.questionsLabel}
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={tc.questionsPlaceholder}
                rows={3}
                className="w-full px-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-sm focus:outline-none focus:border-[#E52320] focus:bg-white transition"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#E52320] hover:bg-[#C51D1A] disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-md shadow-red-500/20 hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? tc.submittingBtn : tc.submitBtn}</span>
            </button>
          </form>
        </motion.div>

        {/* Right Column: Google Maps & Visit Us Details */}
        <div className="lg:col-span-5 space-y-6">
          {/* Interactive Google Map Card with Direct Location Link */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.44, delay: 0.2, ease: EASE_OUT_EXPO }}
            className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm overflow-hidden"
          >
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#E52320]" />
                  <span>{tc.mapTitle}</span>
                </h3>
                <p className="text-[11px] text-gray-500 mt-0.5">{tc.mapCity}</p>
              </div>
              <a
                href={MAP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-lg shadow-xs transition flex items-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>{tc.openApp}</span>
              </a>
            </div>

            {/* Embedded Responsive Map */}
            <div className="w-full h-72 relative bg-gray-100">
              <iframe
                title="Hamotech IT Solutions Google Maps Location"
                src="https://maps.google.com/maps?q=Guduvanchery,+Chennai,+Tamil+Nadu+603202&hl=en&z=15&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full"
              />
            </div>

            {/* Map Action Strip */}
            <div className="p-4 bg-[#FFF5F5] border-t border-red-100 flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs text-gray-600 font-medium">{tc.needDirections}</span>
              <a
                href={MAP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#E52320] hover:underline flex items-center gap-1"
              >
                <span>https://maps.app.goo.gl/gFyQ6qD1h1Egod1N6</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </motion.div>

          {/* Visit Us Address Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.44, delay: 0.26, ease: EASE_OUT_EXPO }}
            className="bg-white rounded-3xl p-6 border border-[#E5E7EB] shadow-sm space-y-4"
          >
            <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider text-xs border-l-2 border-[#E52320] pl-2.5">
              {tc.addressTitle}
            </h3>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              {currentLanguage === 'en' && data?.address ? data.address : tc.mapCity}
            </p>
            <div className="pt-3 border-t border-[#F3F4F6] space-y-2 text-xs text-[#4B5563]">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">{tc.phoneKey}</span>
                <a href="tel:+919884166198" className="font-bold text-gray-900 hover:text-[#E52320]">
                  {PHONE_NUMBER}
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">{tc.emailKey}</span>
                <a href={`mailto:${EMAIL_ADDRESS}`} className="font-bold text-gray-900 hover:text-[#E52320]">
                  {EMAIL_ADDRESS}
                </a>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-gray-500">{tc.hoursKey}</span>
                <span className="font-semibold text-emerald-700">{tc.hoursValue}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
