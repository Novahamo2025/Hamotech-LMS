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
          Welcome back to HAMOTECH LMS. Enter your email or login ID and password to continue.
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
          label="Email Address or Login ID"
          type="text"
          required
          autoComplete="username"
          placeholder="you@example.com or Login ID"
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
