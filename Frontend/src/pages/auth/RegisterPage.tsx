import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { User, Mail, Phone, School, Hash, Lock, ArrowRight, GraduationCap } from 'lucide-react';

const EDUCATION_OPTIONS = [
  'Schooling (10th / 12th)',
  'Diploma',
  'B.Tech / B.E.',
  'B.Sc / BCA / B.Com',
  'M.Tech / M.E.',
  'MCA / M.Sc / MBA',
  'Working Professional',
  'Others',
] as const;

const registerSchema = z
  .object({
    fullName: z.string().min(3, 'Full name must be at least 3 characters'),
    email: z.string().email('Please enter a valid email address'),
    mobile: z.string().regex(/^[0-9+ -]{10,15}$/, 'Please enter a valid mobile phone number'),
    gender: z.enum(['Male', 'Female', 'Other'], {
      message: 'Please select your gender',
    }),
    educationLevel: z.string().min(2, 'Please select your education qualification'),
    customEducation: z.string().optional(),
    college: z.string().optional(),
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
  const [searchParams] = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);

  const courseParam = searchParams.get('course') || '';

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      mobile: '',
      gender: 'Male',
      educationLevel: 'B.Tech / B.E.',
      customEducation: '',
      college: '',
      studentId: '',
      password: '',
      confirmPassword: '',
      consent: false as any,
    },
  });

  const selectedEducation = watch('educationLevel');
  const selectedGender = watch('gender');

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);
    try {
      await registerAuth(data);
      const params = new URLSearchParams({
        registered: '1',
        email: data.email.trim(),
      });
      if (courseParam) params.set('course', courseParam);
      navigate(`/login?${params.toString()}`);
    } catch (err: any) {
      setServerError(err?.message || 'Registration failed. Please verify your details.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-[#20242B] tracking-tight">
          Create Student Account
        </h2>
        <p className="text-xs text-[#737B88] mt-1">
          Register below to create your HAMOTECH LMS student profile and sign in to your learning dashboard.
        </p>
      </div>

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        {serverError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium">
            {serverError}
          </div>
        )}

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

        {/* 3. Contact Number */}
        <Input
          label="Mobile Number"
          type="tel"
          required
          placeholder="+91 98765 43210"
          {...register('mobile')}
          error={errors.mobile?.message}
          leftIcon={<Phone className="w-4 h-4" />}
        />

        {/* 4. Gender */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#20242B]">
            Gender <span className="text-[#D92332]">*</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['Male', 'Female', 'Other'] as const).map((g) => (
              <label
                key={g}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                  selectedGender === g
                    ? 'bg-red-50 border-[#D92332] text-[#D92332]'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  value={g}
                  {...register('gender')}
                  className="accent-[#D92332]"
                />
                <span>{g}</span>
              </label>
            ))}
          </div>
          {errors.gender && (
            <p className="text-xs text-red-600 font-medium">{errors.gender.message}</p>
          )}
        </div>

        {/* 5. Education Qualification */}
        <div className="space-y-1.5">
          <label
            htmlFor="register-education"
            className="block text-xs font-semibold text-[#20242B]"
          >
            Education Qualification <span className="text-[#D92332]">*</span>
          </label>
          <div className="relative">
            <GraduationCap className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="register-education"
              {...register('educationLevel')}
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-gray-300 rounded-lg text-[#20242B] focus:outline-none focus:ring-2 focus:ring-[#D92332]/20 focus:border-[#D92332]"
            >
              {EDUCATION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          {errors.educationLevel && (
            <p className="text-xs text-red-600 font-medium">{errors.educationLevel.message}</p>
          )}
        </div>

        {selectedEducation === 'Others' && (
          <Input
            label="Specify Education / Qualification"
            placeholder="e.g. B.Com, Polytechnic, Career Switcher"
            {...register('customEducation')}
            error={errors.customEducation?.message}
            leftIcon={<GraduationCap className="w-4 h-4" />}
          />
        )}

        {/* 6. College / Institute (Optional) */}
        <Input
          label="College / Institute"
          placeholder="e.g. JNTU College of Engineering or High School"
          {...register('college')}
          error={errors.college?.message}
          leftIcon={<School className="w-4 h-4" />}
        />

        {/* 7. Student ID (Optional) */}
        <Input
          label="College Roll / Student ID (Optional)"
          placeholder="e.g. 22B81A0512"
          {...register('studentId')}
          error={errors.studentId?.message}
          leftIcon={<Hash className="w-4 h-4" />}
          helperText="Leave blank if not yet issued."
        />

        {/* 8. Password */}
        <Input
          label="Password (min. 8 characters)"
          required
          showPasswordToggle
          placeholder="••••••••"
          {...register('password')}
          error={errors.password?.message}
          leftIcon={<Lock className="w-4 h-4" />}
        />

        {/* 9. Confirm Password */}
        <Input
          label="Confirm Password"
          required
          showPasswordToggle
          placeholder="••••••••"
          {...register('confirmPassword')}
          error={errors.confirmPassword?.message}
          leftIcon={<Lock className="w-4 h-4" />}
        />

        {/* 10. Consent Checkbox */}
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
          Complete Registration
        </Button>
      </form>

      <div className="pt-2 text-center text-xs text-[#737B88] border-t border-gray-100">
        Already have a student account?{' '}
        <Link
          to={courseParam ? `/login?course=${encodeURIComponent(courseParam)}` : '/login'}
          className="font-bold text-[#D92332] hover:underline"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
};
