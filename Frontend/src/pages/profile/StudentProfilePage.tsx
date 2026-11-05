import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { User, Mail, Phone, School, Award, Bell, Shield, CheckCircle2 } from 'lucide-react';

export const StudentProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [college, setCollege] = useState(user?.college || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <Card className="p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="relative">
          <img
            src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'}
            alt={user?.fullName}
            className="w-24 h-24 rounded-2xl object-cover ring-2 ring-[#D92332]"
          />
          <span className="absolute -bottom-1.5 -right-1.5 bg-[#D92332] text-white p-1 rounded-full text-[10px]">
            <Award className="w-3.5 h-3.5" />
          </span>
        </div>

        <div className="space-y-2 text-center sm:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-[#20242B]">{user?.fullName}</h1>
            <Badge variant="success" size="sm">Active Student</Badge>
          </div>

          <p className="text-xs text-[#737B88]">{user?.college}</p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[#737B88] pt-1">
            <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-800 font-bold">
              ID: {user?.studentId}
            </span>
            <span>Batch: <strong>2026-A1</strong></span>
            <span>Enrolled Track: <strong>Full Stack Python</strong></span>
          </div>
        </div>
      </Card>

      {/* Profile Edit & Settings Form */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-8">
          <Card className="p-6 space-y-5">
            <h3 className="text-sm font-bold text-[#20242B] border-b border-gray-100 pb-3">
              Personal Information & Academic Registry
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <Input
                label="Full Legal Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                leftIcon={<User className="w-4 h-4" />}
              />

              <Input
                label="Registered Student Email"
                disabled
                value={user?.email || ''}
                leftIcon={<Mail className="w-4 h-4" />}
                helperText="Email changes require administrative verification."
              />

              <Input
                label="Mobile Contact Number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                leftIcon={<Phone className="w-4 h-4" />}
              />

              <Input
                label="College / University"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                leftIcon={<School className="w-4 h-4" />}
              />

              {savedSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Profile details updated successfully.</span>
                </div>
              )}

              <Button type="submit">Save Changes</Button>
            </form>
          </Card>
        </div>

        {/* Right: Security & Badges */}
        <div className="md:col-span-4 space-y-5">
          <Card className="p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#D92332]" />
              <h4 className="text-xs font-bold text-[#20242B]">Academic Verification</h4>
            </div>
            <p className="text-xs text-[#737B88] leading-relaxed">
              Your enrollment credentials are verified for Batch 2026-A1 with qualifying gate access to Module 2.
            </p>
            <div className="pt-2 border-t border-gray-100 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span>Identity Status:</span>
                <strong className="text-emerald-600">Verified</strong>
              </div>
              <div className="flex justify-between">
                <span>Consent Given:</span>
                <strong className="text-emerald-600">Yes</strong>
              </div>
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#D92332]" />
              <h4 className="text-xs font-bold text-[#20242B]">Notifications Preference</h4>
            </div>
            <p className="text-xs text-[#737B88]">
              Receive mentor feedback, quiz schedules, and doubt resolution alerts.
            </p>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#20242B] cursor-pointer pt-1">
              <input type="checkbox" defaultChecked className="accent-[#D92332] rounded" />
              <span>Email & In-App Alerts</span>
            </label>
          </Card>
        </div>
      </div>
    </div>
  );
};
