import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { User, Mail, Phone, School, Hash, Lock, CheckCircle2, ArrowRight } from 'lucide-react';

const registerSchema = z
  .object({
    fullName: z.string().min(3, 'Full name must be at least 3 characters'),
    email: z.string().email('Please enter a valid email address'),
    mobile: z.string().regex(/^[0-9+ -]{10,15}$/, 'Please enter a valid mobile phone number'),
    college: z.string().min(3, 'Please enter your college or institution name'),
    studentId: z.string().optional(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
    consent: z.literal(true, {
      message: 'You must accept the terms and student privacy policy to register',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const { register: registerAuth, isLoading } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      mobile: '',
      college: '',
      studentId: '',
      password: '',
      confirmPassword: '',
      consent: false as any,
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await registerAuth(data);
      // Navigate to OTP verification or directly to syllabus
      navigate('/verify-otp');
    } catch (err: any) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-[#20242B] tracking-tight">
          Create Student Account
        </h2>
        <p className="text-xs text-[#737B88] mt-1">
          Join HAMOTECH LMS to access industry curricula, live code runners, and mentor guidance.
        </p>
      </div>

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        {/* 1. Full Name */}
        <Input
          label="Full Legal Name"
          required
          placeholder="e.g. Arun Kumar"
          {...register('fullName')}
          error={errors.fullName?.message}
          leftIcon={<User className="w-4 h-4" />}
        />

        {/* 2. Email Address */}
        <Input
          label="Email Address"
          type="email"
          required
          placeholder="arun.kumar@example.com"
          {...register('email')}
          error={errors.email?.message}
          leftIcon={<Mail className="w-4 h-4" />}
        />

        {/* 3. Mobile Number */}
        <Input
          label="Mobile Number"
          type="tel"
          required
          placeholder="+91 98765 43210"
          {...register('mobile')}
          error={errors.mobile?.message}
          leftIcon={<Phone className="w-4 h-4" />}
        />

        {/* 4. College / University */}
        <Input
          label="College / Institute"
          required
          placeholder="e.g. JNTU College of Engineering"
          {...register('college')}
          error={errors.college?.message}
          leftIcon={<School className="w-4 h-4" />}
        />

        {/* 5. Student ID (Optional/Configurable) */}
        <Input
          label="College Roll / Student ID (Optional)"
          placeholder="e.g. 22B81A0512"
          {...register('studentId')}
          error={errors.studentId?.message}
          leftIcon={<Hash className="w-4 h-4" />}
          helperText="Leave blank if not yet issued by your university."
        />

        {/* 6. Password */}
        <Input
          label="Password (min. 8 characters)"
          required
          showPasswordToggle
          placeholder="••••••••"
          {...register('password')}
          error={errors.password?.message}
          leftIcon={<Lock className="w-4 h-4" />}
        />

        {/* 7. Confirm Password */}
        <Input
          label="Confirm Password"
          required
          showPasswordToggle
          placeholder="••••••••"
          {...register('confirmPassword')}
          error={errors.confirmPassword?.message}
          leftIcon={<Lock className="w-4 h-4" />}
        />

        {/* 8. Consent Checkbox */}
        <div className="pt-1">
          <label className="flex items-start gap-2.5 text-xs text-[#737B88] cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5 rounded border-gray-300 text-[#D92332] focus:ring-[#D92332] accent-[#D92332]"
              {...register('consent')}
            />
            <span>
              I agree to the <strong className="text-[#20242B]">Academic Code of Conduct</strong> and consent to receiving course notifications and exam reminders.
            </span>
          </label>
          {errors.consent && (
            <p className="text-xs text-red-600 mt-1 font-medium">{errors.consent.message}</p>
          )}
        </div>

        <Button
          type="submit"
          isLoading={isLoading}
          className="w-full mt-2"
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Complete Registration &amp; Verify
        </Button>
      </form>

      <div className="pt-2 text-center text-xs text-[#737B88] border-t border-gray-100">
        Already have a student account?{' '}
        <Link to="/login" className="font-bold text-[#D92332] hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
};
