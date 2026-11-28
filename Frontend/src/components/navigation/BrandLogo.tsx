import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../utils/cn';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  to?: string;
  dark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className,
  size = 'md',
  showTagline = true,
  to = '/dashboard',
  dark = false,
}) => {
  const imgSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  return (
    <Link to={to} className={cn('flex items-center gap-2.5 group select-none', className)}>
      <div className={cn(
        'relative flex items-center justify-center p-1 rounded-lg transition-transform group-hover:scale-105',
        dark ? 'bg-white shadow-xs border border-white/20' : 'bg-transparent'
      )}>
        <img
          src="/assets/hamotech-logo.webp"
          alt="HAMOTECH LMS Emblem"
          className={cn('object-contain', imgSizes[size])}
        />
      </div>
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 leading-none">
          <span className={cn('font-black tracking-tight', dark ? 'text-white' : 'text-[#20242B]', textSizes[size])}>
            HAMOTECH
          </span>
          <span className="bg-[#D92332] text-white font-extrabold text-[10px] px-1.5 py-0.5 rounded-sm tracking-wider uppercase">
            LMS
          </span>
        </div>
        {showTagline && (
          <span className={cn('text-[10px] font-semibold tracking-wider uppercase mt-0.5', dark ? 'text-gray-400' : 'text-[#737B88]')}>
            IT Solutions &bull; Training &bull; Coaching
          </span>
        )}
      </div>
    </Link>
  );
};
