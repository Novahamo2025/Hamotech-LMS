import React from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, LogIn, UserPlus, X, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface EnrollAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseTitle: string;
  courseSlug?: string;
}

/**
 * Reusable enrollment authentication gate modal shown when an unauthenticated
 * visitor (or non-student session) clicks Enroll on any public course card or course detail page.
 */
export const EnrollAuthModal: React.FC<EnrollAuthModalProps> = ({
  isOpen,
  onClose,
  courseTitle,
  courseSlug,
}) => {
  const navigate = useNavigate();
  const { isAuthenticated, role, logout } = useAuth();

  if (!isOpen) return null;

  const isNonStudentSignedIn = isAuthenticated && role !== 'student';
  const query = courseSlug ? `?course=${encodeURIComponent(courseSlug)}` : '';

  const handleGoToAuth = (path: '/register' | '/login') => {
    if (isNonStudentSignedIn) {
      logout();
    }
    onClose();
    navigate(`${path}${query}`);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="enroll-auth-modal-title"
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-white border border-gray-200 shadow-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3.5 pr-6">
          <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6 text-[#E52320]" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#E52320]">
              Student Enrollment Required
            </span>
            <h3
              id="enroll-auth-modal-title"
              className="text-lg font-extrabold text-gray-900 leading-snug mt-0.5"
            >
              Enroll in {courseTitle}
            </h3>
          </div>
        </div>

        <p className="text-sm text-gray-600 leading-relaxed">
          To enroll in courses, access guided coding labs, and track your module progress, please sign in to your student account or register as a new student.
        </p>

        {isNonStudentSignedIn && (
          <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium">
            You are currently signed in with a staff account ({role === 'trainer' ? 'Faculty' : 'Admin'}). Register or sign in with a Student account below to enroll.
          </div>
        )}

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => handleGoToAuth('/register')}
            className="w-full py-3 px-4 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold text-sm shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Sign Up / Register as Student</span>
          </button>

          <button
            type="button"
            onClick={() => handleGoToAuth('/login')}
            className="w-full py-3 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Login with Existing Account</span>
          </button>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-gray-100 text-[11px] text-gray-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Instant access to your Student Dashboard right after login.</span>
        </div>
      </div>
    </div>,
    document.body
  );
};
