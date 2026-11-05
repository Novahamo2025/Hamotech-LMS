import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Lock, Mail, ArrowRight, UserCheck, GraduationCap, FileEdit, Settings, Sparkles } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('arun.kumar@student.hamotech.com');
  const [password, setPassword] = useState('Hamotech@2026');
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [error, setError] = useState<string | null>(null);

  const rolePresets: { role: UserRole; label: string; email: string; icon: any; target: string }[] = [
    {
      role: 'student',
      label: 'Student',
      email: 'arun.kumar@student.hamotech.com',
      icon: GraduationCap,
      target: '/courses/crs_py_101/syllabus',
    },
    {
      role: 'trainer',
      label: 'Trainer',
      email: 'suresh.varma@hamotech.com',
      icon: UserCheck,
      target: '/trainer/dashboard',
    },
    {
      role: 'content_admin',
      label: 'Content Admin',
      email: 'priya.n@hamotech.com',
      icon: FileEdit,
      target: '/content-admin/courses',
    },
    {
      role: 'lms_admin',
      label: 'LMS Admin',
      email: 'admin@hamotech.com',
      icon: Settings,
      target: '/admin/users',
    },
  ];

  const handleSelectRole = (roleItem: typeof rolePresets[0]) => {
    setSelectedRole(roleItem.role);
    setEmail(roleItem.email);
    setPassword('Hamotech@2026');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await login({
        email,
        password,
        role: selectedRole,
      });

      // Role-based redirect
      if (selectedRole === 'trainer') navigate('/trainer/dashboard');
      else if (selectedRole === 'content_admin') navigate('/content-admin/courses');
      else if (selectedRole === 'lms_admin') navigate('/admin/users');
      else navigate('/courses/crs_py_101/syllabus'); // Enrolled student lands directly on syllabus!
    } catch (err: any) {
      setError(err?.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black text-[#20242B] tracking-tight">
          Sign In to Your Learning Portal
        </h2>
        <p className="text-xs text-[#737B88] mt-1">
          Welcome back to HAMOTECH LMS. Enter your credentials to resume your courses.
        </p>
      </div>

      {/* Role Quick Selector Tabs for Instant Demo */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737B88]">
          Quick Demo Account Selector:
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-gray-100 rounded-xl">
          {rolePresets.map((r) => {
            const isSelected = selectedRole === r.role;
            const Icon = r.icon;
            return (
              <button
                key={r.role}
                type="button"
                onClick={() => handleSelectRole(r)}
                className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  isSelected
                    ? 'bg-white text-[#D92332] shadow-2xs font-bold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
            {error}
          </div>
        )}

        <Input
          label="Email Address"
          type="email"
          required
          placeholder="student@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail className="w-4 h-4" />}
        />

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#20242B]">Password</label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-[#D92332] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            label="Password"
            required
            showPasswordToggle
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
          />
        </div>

        <Button
          type="submit"
          isLoading={isLoading}
          className="w-full"
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Sign In as {rolePresets.find((r) => r.role === selectedRole)?.label}
        </Button>
      </form>

      {/* Register Link */}
      <div className="pt-2 text-center text-xs text-[#737B88] border-t border-gray-100">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-bold text-[#D92332] hover:underline">
          Create student account
        </Link>
      </div>
    </div>
  );
};
