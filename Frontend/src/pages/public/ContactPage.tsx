import React, { useEffect, useState } from 'react';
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

export const ContactPage: React.FC = () => {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!name.trim()) {
      setErrorMessage("Please enter your name.");
      return;
    }
    if (!mobile.trim() || mobile.length < 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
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
      setSuccessMessage(response.message || "Thank you! Our counseling team will call you within 2 hours to confirm your demo slot.");
      setName('');
      setMobile('');
      setMessage('');
    } catch (err: any) {
      setErrorMessage(err.response?.data?.mobile?.[0] || "Failed to submit enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Page Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[#E52320] text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Connect With Hamotech IT Solutions</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111827] tracking-tight">
          Talk to Our Career Counselors
        </h1>
        <p className="text-sm sm:text-base text-[#6B7280] max-w-2xl">
          Have questions about course curriculum, batch schedules, fees, or 100% placement support?
          Reach out directly or visit our training center in Guduvanchery, Chennai.
        </p>
      </div>

      {/* Quick Contact Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Phone */}
        <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs hover:border-red-200 transition-all space-y-3">
          <div className="w-11 h-11 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-gray-500 tracking-wider block">Call Directly</span>
            <a href="tel:+919884166198" className="text-base font-extrabold text-[#111827] hover:text-[#E52320] transition">
              {PHONE_NUMBER}
            </a>
          </div>
          <p className="text-[11px] text-gray-500">Mon–Sat: 8 AM to 8:30 PM</p>
        </div>

        {/* Card 2: Email */}
        <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs hover:border-red-200 transition-all space-y-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-gray-500 tracking-wider block">Email Inquiries</span>
            <a href={`mailto:${EMAIL_ADDRESS}`} className="text-xs font-bold text-[#111827] hover:text-blue-600 transition break-all">
              {EMAIL_ADDRESS}
            </a>
          </div>
          <p className="text-[11px] text-gray-500">Quick response within 2 hours</p>
        </div>

        {/* Card 3: WhatsApp Channel */}
        <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs hover:border-emerald-200 transition-all space-y-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#25D366] flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-gray-500 tracking-wider block">WhatsApp Updates</span>
            <a
              href="https://whatsapp.com/channel/0029Vb9J5H1DDmFcMa5YBh32"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-emerald-600 hover:underline inline-flex items-center gap-1"
            >
              <span>Join Channel</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <p className="text-[11px] text-gray-500">Batch schedules &amp; placement alerts</p>
        </div>

        {/* Card 4: Location Pin */}
        <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs hover:border-red-200 transition-all space-y-3">
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-gray-500 tracking-wider block">Institute Location</span>
            <a
              href={MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-purple-600 hover:underline inline-flex items-center gap-1"
            >
              <span>Guduvanchery, Chennai</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <p className="text-[11px] text-gray-500">GST Road, Chennai – 603202</p>
        </div>
      </div>

      {/* Grid: Form (Left 7 Cols) + Map & Visit Us (Right 5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Send Enquiry / Book Demo Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-8 sm:p-10 border border-[#E5E7EB] shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-[#111827]">
              Send an Enquiry / Book Free Demo
            </h2>
            <p className="text-xs text-gray-500">
              Fill in your details and our senior tech counselor will get in touch with you right away.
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
                  Full Name <span className="text-[#E52320]">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Reddy"
                  required
                  className="w-full px-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-sm focus:outline-none focus:border-[#E52320] focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1.5 uppercase tracking-wider">
                  Mobile Number <span className="text-[#E52320]">*</span>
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
                Course Interested In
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
                  <>
                    <option value="Full Stack Development">Full Stack Development (MERN / Python / Java)</option>
                    <option value="Python Programming">Full Stack Python &amp; Django</option>
                    <option value="Java Programming">Full Stack Java &amp; Spring Boot</option>
                    <option value="Software Testing">Software Automation Testing (Selenium)</option>
                    <option value="Cloud & DevOps">Cloud Computing &amp; DevOps (AWS/Azure)</option>
                    <option value="Data Science & AI">Data Science, Analytics &amp; AI</option>
                    <option value="Non-Tech to IT Transition">Non-Tech to IT Switch Program</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#374151] mb-1.5 uppercase tracking-wider">
                Questions, Career Goals or Preferred Demo Slot (Optional)
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Mention your qualification, current job/college, or preferred timing (Morning, Evening, Weekend)..."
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
              <span>{submitting ? "Submitting..." : "Submit Enquiry & Book Free Demo"}</span>
            </button>
          </form>
        </div>

        {/* Right Column: Google Maps & Visit Us Details */}
        <div className="lg:col-span-5 space-y-6">
          {/* Interactive Google Map Card with Direct Location Link */}
          <div className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#E52320]" />
                  <span>Google Map Location</span>
                </h3>
                <p className="text-[11px] text-gray-500 mt-0.5">Guduvanchery, Chennai, Tamil Nadu – 603202</p>
              </div>
              <a
                href={MAP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-lg shadow-xs transition flex items-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Open App</span>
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
            <div className="p-4 bg-[#FFF5F5] border-t border-red-100 flex items-center justify-between">
              <span className="text-xs text-gray-600 font-medium">Need instant directions?</span>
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
          </div>

          {/* Visit Us Address Card */}
          <div className="bg-white rounded-3xl p-6 border border-[#E5E7EB] shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider text-xs border-l-2 border-[#E52320] pl-2.5">
              Center Address &amp; Timings
            </h3>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              {data?.address || "Guduvanchery, Chennai, Tamil Nadu – 603202"}
            </p>
            <div className="pt-3 border-t border-[#F3F4F6] space-y-2 text-xs text-[#4B5563]">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Phone:</span>
                <a href="tel:+919884166198" className="font-bold text-gray-900 hover:text-[#E52320]">
                  {PHONE_NUMBER}
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Email:</span>
                <a href={`mailto:${EMAIL_ADDRESS}`} className="font-bold text-gray-900 hover:text-[#E52320]">
                  {EMAIL_ADDRESS}
                </a>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-gray-500">Hours:</span>
                <span className="font-semibold text-emerald-700">Mon–Sat 8:00 AM – 8:30 PM</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
