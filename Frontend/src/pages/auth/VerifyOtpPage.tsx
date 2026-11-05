import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { Button } from '../../components/common/Button';
import { ShieldCheck, ArrowRight, RotateCcw } from 'lucide-react';

export const VerifyOtpPage: React.FC = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (val: string, index: number) => {
    if (!/^[0-9]?$/.test(val)) return;
    const nextOtp = [...otp];
    nextOtp[index] = val;
    setOtp(nextOtp);

    // Auto advance focus
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await authService.verifyOtp('student@example.com', otp.join(''));
      navigate('/profile-completion');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-12 h-12 rounded-full bg-red-50 text-[#D92332] flex items-center justify-center mx-auto mb-3">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-black text-[#20242B] tracking-tight">
          Verify Your Student Email
        </h2>
        <p className="text-xs text-[#737B88] mt-1 max-w-xs mx-auto">
          We sent a 6-digit confirmation code to your registered email address. Enter it below to activate your account.
        </p>
      </div>

      <form onSubmit={handleVerify} className="space-y-6">
        {/* 6 Digit Inputs */}
        <div className="flex justify-center gap-2 sm:gap-3">
          {otp.map((digit, i) => (
            <input
              key={i}
              id={`otp-${i}`}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(e.target.value, i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              className="w-11 h-12 sm:w-12 sm:h-14 text-center font-mono text-lg font-bold border border-[#E5E7EB] rounded-xl focus:border-[#D92332] focus:ring-2 focus:ring-[#D92332] text-[#20242B] bg-white transition-all"
            />
          ))}
        </div>

        <Button
          type="submit"
          isLoading={isLoading}
          disabled={otp.some((d) => !d)}
          className="w-full"
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Verify &amp; Continue
        </Button>
      </form>

      <div className="text-center text-xs text-[#737B88] space-y-1">
        <p>Didn&apos;t receive code?</p>
        <button
          type="button"
          onClick={() => alert('Verification code resent!')}
          className="font-bold text-[#D92332] hover:underline flex items-center justify-center gap-1 mx-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Resend 6-Digit Code
        </button>
      </div>
    </div>
  );
};
