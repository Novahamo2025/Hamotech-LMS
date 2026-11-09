import React, { useEffect, useState } from 'react';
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
      setSuccessMessage(response.message || "Thank you! Our counseling team will call you within 2 hours.");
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
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#111827] tracking-tight">
          Talk to us
        </h1>
        <p className="text-sm text-[#6B7280] mt-1">
          Enquiry form, address and demo booking.
        </p>
      </div>

      {/* Grid: Left Column (Form) + Right Column (Address & Map) matching Screen W4 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column (Span 2): Send an enquiry */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 md:p-10 border border-[#E5E7EB] shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-[#111827]">Send an enquiry</h2>

          {successMessage && (
            <div className="p-4 bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl text-xs font-semibold text-[#065F46]">
              ✓ {successMessage}
            </div>
          )}

          {errorMessage && (
            <div className="p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-xs font-semibold text-[#991B1B]">
              ✕ {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ravi Kumar"
                required
                className="w-full px-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-sm focus:outline-none focus:border-[#E52320] focus:bg-white transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Mobile
              </label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98765 43210"
                required
                className="w-full px-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-sm focus:outline-none focus:border-[#E52320] focus:bg-white transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Course interested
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
                    <option value="Full Stack Development">Full Stack Development</option>
                    <option value="Python Programming">Python Programming</option>
                    <option value="Java Programming">Java Programming</option>
                    <option value="Software Testing">Software Testing</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Questions or preferred demo slot (optional)
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your learning goals or batch timings..."
                rows={3}
                className="w-full px-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-sm focus:outline-none focus:border-[#E52320] focus:bg-white transition"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-8 py-3.5 bg-[#E52320] hover:bg-[#C51D1A] disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-sm transition"
            >
              {submitting ? "Submitting..." : "Submit"}
            </button>
          </form>
        </div>

        {/* Right Column (Span 1): Visit us & Map location matching Screen W4 */}
        <div className="space-y-6">
          {/* Visit Us Card */}
          <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-[#111827]">Visit us</h3>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              {data?.address || "Plot 42, Hitech City Main Road, Madhapur, Hyderabad, Telangana 500081"}
            </p>
            <div className="pt-2 border-t border-[#F3F4F6] text-xs text-[#6B7280] space-y-1">
              <p>{data?.phone || "[Phone]"}</p>
              <p>{data?.email || "[Email]"}</p>
            </div>
          </div>

          {/* Map Location Card matching W4 */}
          <div className="bg-[#FFF5F5] rounded-3xl p-10 border border-[#FEE2E2] flex items-center justify-center text-center min-h-[180px]">
            <a
              href={data?.map_location_url || "https://maps.google.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-[#E52320] hover:underline flex items-center gap-2"
            >
              <svg className="w-5 h-5 text-[#E52320]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Map location
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
