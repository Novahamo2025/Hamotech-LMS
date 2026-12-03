import React, { useEffect, useState } from 'react';
import { X, Video, Wrench, User, Phone, Mail, Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/adminService';

export interface SelectedEventForEnroll {
  type: 'webinar' | 'workshop';
  id: string;
  title: string;
  subtitle?: string;
}

interface EventEnrollModalProps {
  event: SelectedEventForEnroll | null;
  onClose: () => void;
  onEnrolled: (eventKey: string, eventTitle: string) => void;
}

/**
 * Registration modal shown when a student clicks Enroll on a Live Webinar/Masterclass
 * or Hands-on Workshop/Bootcamp. Auto-fills student Name, Contact Number, and Email,
 * and requires verifying the student's account password to submit enrollment.
 */
export const EventEnrollModal: React.FC<EventEnrollModalProps> = ({
  event,
  onClose,
  onEnrolled,
}) => {
  const { user } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (event) {
      setFullName(user?.fullName || '');
      setPhone(user?.mobile || '');
      setEmail(user?.email || '');
      setPassword('');
      setShowPassword(false);
      setError(null);
    }
  }, [event, user]);

  if (!event) return null;

  const isWebinar = event.type === 'webinar';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setError('Name, contact number, and email are required.');
      return;
    }
    if (!password) {
      setError('Please enter your account password to confirm enrollment.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminService.enrollStudentEvent({
        event_type: event.type,
        event_id: event.id,
        event_title: event.title,
        full_name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password,
      });
      const eventKey = res?.enrollment?.event_key || `${event.type}:${event.id}`;
      onEnrolled(eventKey, event.title);
      onClose();
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.detail ||
        'Invalid password or failed to enroll. Please verify your password.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-enroll-modal-title"
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-white border border-gray-200 shadow-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close enrollment modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3 pr-6">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
              isWebinar
                ? 'bg-red-50 border-red-100 text-[#E52320]'
                : 'bg-indigo-50 border-indigo-100 text-indigo-600'
            }`}
          >
            {isWebinar ? <Video className="w-5 h-5" /> : <Wrench className="w-5 h-5" />}
          </div>
          <div>
            <span
              className={`text-[10px] font-extrabold uppercase tracking-wider ${
                isWebinar ? 'text-[#E52320]' : 'text-indigo-600'
              }`}
            >
              {isWebinar ? 'Live Webinar & Masterclass Enrollment' : 'Hands-on Workshop & Bootcamp Enrollment'}
            </span>
            <h3
              id="event-enroll-modal-title"
              className="text-base font-extrabold text-gray-900 leading-snug mt-0.5"
            >
              {event.title}
            </h3>
            {event.subtitle && (
              <p className="text-[11px] text-gray-500 mt-0.5">{event.subtitle}</p>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {error && (
            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="event-enroll-name" className="block font-bold text-gray-700 mb-1">
              Full Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="event-enroll-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:border-[#E52320] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="event-enroll-phone" className="block font-bold text-gray-700 mb-1">
              Contact Number *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="event-enroll-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:border-[#E52320] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="event-enroll-email" className="block font-bold text-gray-700 mb-1">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="event-enroll-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:border-[#E52320] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="event-enroll-password" className="block font-bold text-gray-700 mb-1">
              Account Password (Verify to Enroll) *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="event-enroll-password"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Enter your account password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-9 py-2 bg-white border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:border-[#E52320]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-5 py-2 rounded-xl text-white font-bold shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60 ${
                isWebinar
                  ? 'bg-[#E52320] hover:bg-[#C51D1A]'
                  : 'bg-gray-900 hover:bg-black'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? 'Verifying...' : 'Verify Password & Enroll'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
