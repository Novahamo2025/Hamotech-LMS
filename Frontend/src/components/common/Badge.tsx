import React from 'react';
import { cn } from '../../utils/cn';
import { ModuleState } from '../../types';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'moduleState';
  moduleState?: ModuleState;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  moduleState,
  size = 'md',
  children,
  ...props
}) => {
  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5 rounded-md font-medium tracking-wide',
    md: 'text-xs px-2.5 py-1 rounded-full font-semibold',
  };

  if (variant === 'moduleState' && moduleState) {
    switch (moduleState) {
      case 'PASSED':
        return (
          <span className={cn('bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1', sizeStyles[size], className)} {...props}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            PASSED (≥ 70%)
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span className={cn('bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1', sizeStyles[size], className)} {...props}>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            IN PROGRESS
          </span>
        );
      case 'AVAILABLE':
        return (
          <span className={cn('bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1', sizeStyles[size], className)} {...props}>
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            AVAILABLE
          </span>
        );
      case 'LOCKED':
      default:
        return (
          <span className={cn('bg-gray-100 text-gray-500 border border-gray-200 flex items-center gap-1', sizeStyles[size], className)} {...props}>
            <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
            LOCKED
          </span>
        );
    }
  }

  const variants = {
    default: 'bg-red-50 text-[#D92332] border border-red-100',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200',
    info: 'bg-blue-50 text-blue-700 border border-blue-200',
    neutral: 'bg-gray-100 text-gray-700 border border-gray-200',
    moduleState: '',
  };

  return (
    <span className={cn('inline-flex items-center gap-1', variants[variant], sizeStyles[size], className)} {...props}>
      {children}
    </span>
  );
};
