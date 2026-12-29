import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { authService } from '../../services/authService';
import {
  X,
  User,
  Mail,
  Phone,
  School,
  Lock,
  Camera,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Shield,
  Upload,
  Sparkles,
  KeyRound,
  BadgeCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { cn } from '../../utils/cn';

export const PRESET_AVATARS = [
  {
    id: 'av_1',
    label: 'Student 1',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'av_2',
    label: 'Student 2',
    url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'av_3',
    label: 'Developer 1',
    url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'av_4',
    label: 'Engineer 1',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'av_5',
    label: 'Tech Lead',
    url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'av_6',
    label: 'Coder',
    url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=250&q=80',
  },
];

interface StudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'profile' | 'password';
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'profile',
}) => {
  const { user, updateUser } = useAuth();
  const { currentLanguage } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<'profile' | 'password'>(initialTab);

  // Profile Form State
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [college, setCollege] = useState(user?.college || '');
  const [avatarUrl, setAvatarUrl] = useState(
    user?.avatarUrl ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
  );
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password Reset Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);

  // Sync state whenever modal opens or user changes
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setFullName(user?.fullName || '');
      setMobile(user?.mobile || '');
      setCollege(user?.college || '');
      setAvatarUrl(
        user?.avatarUrl ||
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
      );
      setProfileSuccess(null);
      setProfileError(null);
      setPasswordSuccess(null);
      setPasswordError(null);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  }, [isOpen, initialTab, user]);

  if (!isOpen) return null;

  // Handle local image file upload preview
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setProfileError('Photo file size exceeds 2MB limit. Please choose a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setAvatarUrl(dataUrl);
        setProfileSuccess('Custom photo loaded! Click "Save Changes" to apply.');
      }
    };
    reader.readAsDataURL(file);
  };

  // Save Profile Changes
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setProfileError(null);
    setProfileSuccess(null);

    try {
      await authService.updateProfile({
        fullName,
        mobile,
        college,
        avatarUrl,
      });
      updateUser({
        fullName,
        mobile,
        college,
        avatarUrl,
      });
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      setProfileSuccess('Profile picture and details updated successfully!');
      setTimeout(() => setProfileSuccess(null), 4000);
    } catch (err: any) {
      setProfileError(err?.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  // Reset / Change Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setIsSaving(true);
    try {
      await authService.changePassword({
        email: user?.email,
        currentPassword,
        newPassword,
      });
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
      setPasswordSuccess('Password reset successfully! Your new password is now active.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(null), 5000);
    } catch (err: any) {
      setPasswordError(err?.message || 'Failed to reset password.');
    } finally {
      setIsSaving(false);
    }
  };

  // Multilingual Labels
  const labels = {
    en: {
      title: 'Student Profile & Settings',
      subtitle: 'Manage your profile picture, academic identity, and password security.',
      tabProfile: 'Profile & Avatar',
      tabPassword: 'Reset Password',
      currentPhoto: 'Profile Picture',
      changePhoto: 'Change Photo',
      choosePreset: 'Or Choose from Presets:',
      uploadCustom: 'Upload from Device',
      fullName: 'Full Legal Name',
      email: 'Registered Student Email',
      verifiedEmail: 'Verified Email',
      mobile: 'Mobile Contact Number',
      college: 'College / Institute',
      studentId: 'Student ID Code',
      saveProfile: 'Save Profile Changes',
      saving: 'Saving...',
      currentPassword: 'Current Password',
      newPassword: 'New Password',
      confirmPassword: 'Confirm New Password',
      changePasswordBtn: 'Update / Reset Password',
      passwordHelp: 'Password must be at least 6 characters. Use letters, numbers, and symbols for high security.',
    },
    te: {
      title: 'స్టూడెంట్ ప్రొఫైల్ & సెట్టింగ్‌లు',
      subtitle: 'మీ ప్రొఫైల్ చిత్రం, అకాడమిక్ వివరాలు మరియు పాస్‌వర్డ్ భద్రతను నిర్వహించండి.',
      tabProfile: 'ప్రొఫైల్ & ఫోటో',
      tabPassword: 'పాస్‌వర్డ్ రీసెట్',
      currentPhoto: 'ప్రొఫైల్ చిత్రం',
      changePhoto: 'ఫోటో మార్చండి',
      choosePreset: 'లేదా సూచించిన ఫోటో ఎంచుకోండి:',
      uploadCustom: 'ఫోన్/ల్యాప్‌టాప్ నుండి అప్‌లోడ్ చేయండి',
      fullName: 'పూర్తి పేరు',
      email: 'నమోదైన స్టూడెంట్ ఈమెయిల్',
      verifiedEmail: 'ధృవీకరించబడిన ఈమెయిల్',
      mobile: 'మొబైల్ ఫోన్ నంబర్',
      college: 'కాలేజ్ / ఇన్స్టిట్యూట్',
      studentId: 'స్టూడెంట్ ID కోడ్',
      saveProfile: 'వివరాలు సేవ్ చేయండి',
      saving: 'సేవ్ అవుతోంది...',
      currentPassword: 'ప్రస్తుత పాస్‌వర్డ్',
      newPassword: 'కొత్త పాస్‌వర్డ్',
      confirmPassword: 'కొత్త పాస్‌వర్డ్ ధృవీకరించండి',
      changePasswordBtn: 'పాస్‌వర్డ్ రీసెట్ చేయండి',
      passwordHelp: 'పాస్‌వర్డ్ కనీసం 6 అక్షరాలు కలిగి ఉండాలి.',
    },
    ta: {
      title: 'மாணவர் சுயவிவரம் & அமைப்புகள்',
      subtitle: 'உங்கள் சுயவிவரப் படம், கல்வி விவரங்கள் மற்றும் கடவுச்சொல் பாதுகாப்பை நிர்வகிக்கவும்.',
      tabProfile: 'சுயவிவரம் & படம்',
      tabPassword: 'கடவுச்சொல் மீட்டமை',
      currentPhoto: 'சுயவிவரப் படம்',
      changePhoto: 'புகைப்படத்தை மாற்று',
      choosePreset: 'அல்லது பரிந்துரைக்கப்பட்ட படத்தைத் தேர்வுசெய்க:',
      uploadCustom: 'சாதனத்திலிருந்து பதிவேற்றுக',
      fullName: 'முழுப் பெயர்',
      email: 'பதிவுசெய்யப்பட்ட மின்னஞ்சல்',
      verifiedEmail: 'சரிபார்க்கப்பட்ட மின்னஞ்சல்',
      mobile: 'கைபேசி எண்',
      college: 'கல்லூரி / நிறுவனம்',
      studentId: 'மாணவர் அடையாளக் குறியீடு',
      saveProfile: 'மாற்றங்களைச் சேமிக்க',
      saving: 'சேமிக்கிறது...',
      currentPassword: 'தற்போதைய கடவுச்சொல்',
      newPassword: 'புதிய கடவுச்சொல்',
      confirmPassword: 'புதிய கடவுச்சொல்லை உறுதிப்படுத்துக',
      changePasswordBtn: 'கடவுச்சொல்லைப் புதுப்பிக்க',
      passwordHelp: 'கடவுச்சொல் குறைந்தது 6 எழுத்துகள் கொண்டிருக்க வேண்டும்.',
    },
  }[currentLanguage as 'en' | 'te' | 'ta'] || {
    title: 'Student Profile & Settings',
    subtitle: 'Manage your profile picture, academic identity, and password security.',
    tabProfile: 'Profile & Avatar',
    tabPassword: 'Reset Password',
    currentPhoto: 'Profile Picture',
    changePhoto: 'Change Photo',
    choosePreset: 'Or Choose from Presets:',
    uploadCustom: 'Upload from Device',
    fullName: 'Full Legal Name',
    email: 'Registered Student Email',
    verifiedEmail: 'Verified Email',
    mobile: 'Mobile Contact Number',
    college: 'College / Institute',
    studentId: 'Student ID Code',
    saveProfile: 'Save Profile Changes',
    saving: 'Saving...',
    currentPassword: 'Current Password',
    newPassword: 'New Password',
    confirmPassword: 'Confirm New Password',
    changePasswordBtn: 'Update / Reset Password',
    passwordHelp: 'Password must be at least 6 characters. Use letters, numbers, and symbols for high security.',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#111827] text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-gray-800 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-red-600/20 text-[#E52320] border border-red-500/30">
              <User className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-black tracking-tight">{labels.title}</h2>
              <p className="text-xs text-gray-400 mt-0.5">{labels.subtitle}</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-5 bg-gray-800/80 p-1 rounded-xl border border-gray-700">
            <button
              onClick={() => setActiveTab('profile')}
              className={cn(
                'flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer',
                activeTab === 'profile'
                  ? 'bg-[#E52320] text-white shadow-xs'
                  : 'text-gray-400 hover:text-white'
              )}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{labels.tabProfile}</span>
            </button>
            <button
              onClick={() => setActiveTab('password')}
              className={cn(
                'flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer',
                activeTab === 'password'
                  ? 'bg-[#E52320] text-white shadow-xs'
                  : 'text-gray-400 hover:text-white'
              )}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{labels.tabPassword}</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto">
          {/* TAB 1: PROFILE & AVATAR PICTURE */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              {profileSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{profileSuccess}</span>
                </div>
              )}

              {profileError && (
                <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{profileError}</span>
                </div>
              )}

              {/* Avatar Selection & Preview */}
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-4">
                <div className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  {labels.currentPhoto}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-5">
                  <div className="relative group shrink-0">
                    <img
                      src={avatarUrl}
                      alt="Student Avatar"
                      className="w-24 h-24 rounded-2xl object-cover ring-4 ring-red-500/20 shadow-md"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 bg-black/50 text-white rounded-2xl opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-all cursor-pointer text-[10px] font-bold"
                    >
                      <Camera className="w-5 h-5 mb-1" />
                      <span>{labels.changePhoto}</span>
                    </button>
                  </div>

                  <div className="space-y-2 text-center sm:text-left flex-1">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl bg-white border border-gray-300 hover:border-gray-400 text-gray-700 text-xs font-bold flex items-center justify-center gap-2 shadow-2xs hover:bg-gray-50 transition-all cursor-pointer w-full sm:w-auto"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#E52320]" />
                      <span>{labels.uploadCustom}</span>
                    </button>
                    <p className="text-[11px] text-gray-500">
                      Supports JPG, PNG, WEBP up to 2MB. Instant live preview.
                    </p>
                  </div>
                </div>

                {/* Preset Avatars Row */}
                <div className="pt-3 border-t border-gray-200 space-y-2">
                  <span className="text-[11px] font-bold text-gray-600">
                    {labels.choosePreset}
                  </span>
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                    {PRESET_AVATARS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setAvatarUrl(preset.url);
                          setProfileSuccess('Preset photo selected! Click "Save Changes" to apply.');
                        }}
                        className={cn(
                          'relative rounded-xl overflow-hidden p-0.5 border-2 transition-all shrink-0 cursor-pointer',
                          avatarUrl === preset.url
                            ? 'border-[#E52320] ring-2 ring-red-500/30 scale-105'
                            : 'border-transparent hover:border-gray-300'
                        )}
                        title={preset.label}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Personal Information Inputs */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {labels.fullName}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                      <User className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {labels.email}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="email"
                      value={user?.email || 'student@hamotech.com'}
                      disabled
                      className="w-full pl-9 pr-24 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs font-bold text-gray-500 cursor-not-allowed"
                    />
                    <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-[10px] font-bold text-emerald-600">
                      <BadgeCheck className="w-3.5 h-3.5 mr-1" />
                      {labels.verifiedEmail}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      {labels.mobile}
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                        <Phone className="w-4 h-4" />
                      </span>
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      {user?.role === 'lms_admin' || user?.role === 'content_admin'
                        ? 'Administrator ID'
                        : user?.role === 'trainer'
                        ? 'Faculty ID'
                        : labels.studentId}
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                        <Shield className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        value={
                          user?.studentId ||
                          (user?.role === 'lms_admin' || user?.role === 'content_admin'
                            ? 'HAMO-ADM-2026-001'
                            : user?.role === 'trainer'
                            ? 'HAMO-TRN-2026-002'
                            : 'HAMO-STD-2026-015')
                        }
                        disabled
                        className="w-full pl-9 pr-3 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs font-mono font-bold text-gray-600 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {labels.college}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                      <School className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="e.g. Hamotech Tech Academy"
                      className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320] focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isSaving ? labels.saving : labels.saveProfile}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: RESET PASSWORD */}
          {activeTab === 'password' && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              {passwordSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              {passwordError && (
                <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold">Student Account Security Protocol</p>
                  <p className="text-[11px] text-amber-700 mt-0.5">{labels.passwordHelp}</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {labels.currentPassword}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showCurrent ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    placeholder="Enter your current password"
                    className="w-full pl-9 pr-10 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320] focus:bg-white transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {labels.newPassword}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <input
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="Enter new secure password (min 6 characters)"
                    className="w-full pl-9 pr-10 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320] focus:bg-white transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {labels.confirmPassword}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="Re-enter new secure password"
                    className="w-full pl-9 pr-10 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320] focus:bg-white transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{isSaving ? labels.saving : labels.changePasswordBtn}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
