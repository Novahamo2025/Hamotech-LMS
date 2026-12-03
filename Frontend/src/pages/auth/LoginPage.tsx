import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Lock, Mail, ArrowRight, CheckCircle2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const registeredSuccess = searchParams.get('registered') === '1';
  const prefilledEmail = searchParams.get('email') || '';

  const [email, setEmail] = useState(prefilledEmail);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (prefilledEmail) {
      setEmail(prefilledEmail);
    }
  }, [prefilledEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const loggedInUser = await login({ email, password });

      if (loggedInUser.role === 'trainer') {
        navigate('/trainer/dashboard');
      } else if (loggedInUser.role === 'content_admin') {
        navigate('/content-admin/courses');
      } else if (loggedInUser.role === 'lms_admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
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
          Welcome back to HAMOTECH LMS. Enter your email and password to continue.
        </p>
      </div>

      {/* Unified Sign-In Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {registeredSuccess && !error && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <strong>Registration successful!</strong> Sign in with your registered email and password to open your Student Dashboard.
            </span>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
            {error}
          </div>
        )}

        <Input
          label="Email Address"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail className="w-4 h-4" />}
        />

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="text-xs font-semibold text-[#20242B]">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-[#D92332] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="login-password"
            required
            autoComplete="current-password"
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
          Sign In
        </Button>
      </form>

      {/* 1-Click Test Credentials Helper */}
      <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-gray-600 font-medium">Test Student Credentials:</span>
          <button
            type="button"
            onClick={async () => {
              setEmail('student@hamotech.com');
              setPassword('Test1@1234');
              setError(null);
              try {
                await login({ email: 'student@hamotech.com', password: 'Test1@1234' });
                // Ensure Python course is enrolled
                const currentEnrolled = JSON.parse(localStorage.getItem('hamotech_enrolled_courses') || '[]');
                const updated = Array.from(new Set([...currentEnrolled, '1', 'crs_py_101']));
                localStorage.setItem('hamotech_enrolled_courses', JSON.stringify(updated));
                navigate('/dashboard');
              } catch (err: any) {
                setError(err?.message || 'Student login failed.');
              }
            }}
            className="text-[#E52320] font-bold hover:underline bg-white px-2.5 py-1 rounded-lg border border-gray-200 shadow-2xs cursor-pointer"
            title="1-Click login as test student"
          >
            Auto-Fill Student Login
          </button>
        </div>
        <div className="flex items-center justify-between pt-1 border-t border-gray-200/60">
          <span className="text-gray-600 font-medium">Faculty Instructor Login:</span>
          <button
            type="button"
            onClick={async () => {
              setEmail('trainer@hamotech.com');
              setPassword('Trainer@1234');
              setError(null);
              try {
                await login({ email: 'trainer@hamotech.com', password: 'Trainer@1234' });
                navigate('/trainer/dashboard');
              } catch (err: any) {
                setError(err?.message || 'Trainer login failed.');
              }
            }}
            className="text-blue-700 font-bold hover:underline bg-white px-2.5 py-1 rounded-lg border border-gray-200 shadow-2xs cursor-pointer"
            title="1-Click login as allocated faculty instructor"
          >
            Auto-Fill Faculty Login
          </button>
        </div>
        <div className="flex items-center justify-between pt-1 border-t border-gray-200/60">
          <span className="text-gray-600 font-medium">Administrator Login:</span>
          <button
            type="button"
            onClick={async () => {
              setEmail('admin@hamotechlms.in');
              setPassword('Hamotech@1234');
              setError(null);
              try {
                await login({ email: 'admin@hamotechlms.in', password: 'Hamotech@1234' });
                navigate('/admin/dashboard');
              } catch (err: any) {
                setError(err?.message || 'Admin login failed.');
              }
            }}
            className="text-gray-800 font-bold hover:underline bg-white px-2.5 py-1 rounded-lg border border-gray-200 shadow-2xs cursor-pointer"
            title="1-Click login as admin"
          >
            Auto-Fill Admin Login
          </button>
        </div>
      </div>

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
