import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { authService } from '../../services/authService';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import {
  User,
  Mail,
  Phone,
  School,
  Award,
  Bell,
  Shield,
  CheckCircle2,
  AlertCircle,
  Camera,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  Upload,
  Sparkles,
  BadgeCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PRESET_AVATARS } from '../../components/profile/StudentProfileModal';

export const StudentProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { currentLanguage } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Profile Information State
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [college, setCollege] = useState(user?.college || '');
  const [avatarUrl, setAvatarUrl] = useState(
    user?.avatarUrl ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
  );
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Password Reset State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // Handle local file upload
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
        setProfileSuccess('Custom photo loaded! Click "Save Profile Changes" to apply.');
      }
    };
    reader.readAsDataURL(file);
  };

  // Save Profile Info & Avatar
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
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
      setIsSavingProfile(false);
    }
  };

  // Handle Password Reset
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setIsSavingPassword(true);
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
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* 1. Profile Header Hero */}
      <Card className="p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 bg-gradient-to-r from-white via-gray-50/50 to-white border border-gray-200">
        <div className="relative group shrink-0">
          <img
            src={avatarUrl}
            alt={fullName || user?.fullName}
            className="w-24 h-24 rounded-2xl object-cover ring-4 ring-[#E52320]/20 shadow-md"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute inset-0 bg-black/50 text-white rounded-2xl opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-all cursor-pointer text-[10px] font-bold"
            title="Change Profile Photo"
          >
            <Camera className="w-5 h-5 mb-1" />
            <span>Change</span>
          </button>
          <span className="absolute -bottom-1.5 -right-1.5 bg-[#E52320] text-white p-1 rounded-full text-[10px] shadow-xs">
            <Award className="w-3.5 h-3.5" />
          </span>
        </div>

        <div className="space-y-2 text-center sm:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-gray-900">
              {fullName || user?.fullName}
            </h1>
            <Badge
              variant={user?.role === 'lms_admin' || user?.role === 'content_admin' ? 'danger' : user?.role === 'trainer' ? 'info' : 'success'}
              size="sm"
            >
              {user?.role === 'lms_admin' || user?.role === 'content_admin'
                ? 'System Administrator'
                : user?.role === 'trainer'
                ? 'Faculty Instructor'
                : 'Active Student'}
            </Badge>
          </div>

          <p className="text-xs text-gray-600 font-medium">
            {college || user?.college || (user?.role === 'lms_admin' || user?.role === 'content_admin' ? 'Hamotech Administration' : user?.role === 'trainer' ? 'Hamotech Faculty Dept' : 'Hamotech Tech Academy')}
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-gray-600 pt-1">
            <span className="font-mono bg-gray-100 px-2 py-0.5 rounded-md text-gray-800 font-bold border border-gray-200">
              ID: {user?.studentId || (user?.role === 'lms_admin' || user?.role === 'content_admin' ? 'HAMO-ADM-2026-001' : user?.role === 'trainer' ? 'HAMO-TRN-2026-002' : 'HAMO-STD-2026-015')}
            </span>
            <span className="bg-red-50 text-[#E52320] px-2 py-0.5 rounded-md font-bold border border-red-100">
              {user?.role === 'lms_admin' || user?.role === 'content_admin' ? 'Role: LMS Operations' : user?.role === 'trainer' ? 'Role: Teaching Faculty' : 'Batch: 2026-A1'}
            </span>
            <span className="bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md font-bold border border-emerald-100">
              {user?.role === 'lms_admin' || user?.role === 'content_admin' ? 'Scope: System Administration' : user?.role === 'trainer' ? 'Scope: Allocated Curriculum' : 'Track: Python Basics & Full Stack'}
            </span>
          </div>

          {/* Preset Avatars Row */}
          <div className="pt-3 border-t border-gray-100 flex items-center gap-2">
            <span className="text-[11px] font-bold text-gray-500">Pick Avatar:</span>
            <div className="flex items-center gap-1.5 overflow-x-auto">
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
                className="p-1.5 rounded-lg border border-dashed border-gray-300 hover:border-[#E52320] text-gray-600 hover:text-[#E52320] text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                title="Upload custom image"
              >
                <Upload className="w-3 h-3" />
                <span>Upload</span>
              </button>
              {PRESET_AVATARS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setAvatarUrl(preset.url);
                    setProfileSuccess('Preset selected! Click "Save Changes" to save.');
                  }}
                  className={`relative rounded-lg overflow-hidden p-0.5 border transition-all cursor-pointer ${
                    avatarUrl === preset.url
                      ? 'border-[#E52320] ring-2 ring-red-500/30 scale-105'
                      : 'border-transparent hover:border-gray-300'
                  }`}
                  title={preset.label}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    className="w-7 h-7 rounded-md object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* 2. Main Content Grid: Profile Form + Password Reset */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Column: Personal Information */}
        <div className="md:col-span-7 space-y-6">
          <Card className="p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-black text-gray-900 flex items-center gap-2">
                <User className="w-4 h-4 text-[#E52320]" />
                <span>Personal Information & Academic Registry</span>
              </h3>
            </div>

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

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <Input
                label="Full Legal Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                leftIcon={<User className="w-4 h-4" />}
                required
              />

              <Input
                label="Registered Student Email"
                disabled
                value={user?.email || 'student@hamotech.com'}
                leftIcon={<Mail className="w-4 h-4" />}
                helperText="Verified account email. Contact admin for official change."
              />

              <Input
                label="Mobile Contact Number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                leftIcon={<Phone className="w-4 h-4" />}
              />

              <Input
                label="College / Institute"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                leftIcon={<School className="w-4 h-4" />}
                placeholder="e.g. Hamotech Tech Academy"
              />

              <Button type="submit" disabled={isSavingProfile} className="w-full sm:w-auto">
                <Sparkles className="w-3.5 h-3.5 mr-1" />
                <span>{isSavingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Column: Password Reset & Security */}
        <div className="md:col-span-5 space-y-6">
          <Card className="p-6 space-y-5 border-red-100 shadow-xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-black text-gray-900 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#E52320]" />
                <span>Reset Student Password</span>
              </h3>
            </div>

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

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Current Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showCurrent ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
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
                  New Password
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
                    placeholder="Min 6 characters"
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
                  Confirm New Password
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
                    placeholder="Re-enter new password"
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

              <button
                type="submit"
                disabled={isSavingPassword}
                className="w-full py-2.5 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{isSavingPassword ? 'Updating...' : 'Update / Reset Password'}</span>
              </button>
            </form>
          </Card>

          {/* Academic Verification Badge */}
          <Card className="p-5 space-y-3 bg-gray-50/50">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#E52320]" />
              <h4 className="text-xs font-bold text-gray-900">Academic Verification</h4>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Your enrollment credentials are verified for Batch 2026-A1 with qualifying gate access to Module 2.
            </p>
            <div className="pt-2 border-t border-gray-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Identity Status:</span>
                <strong className="text-emerald-600 flex items-center gap-1">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  Verified Student
                </strong>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
