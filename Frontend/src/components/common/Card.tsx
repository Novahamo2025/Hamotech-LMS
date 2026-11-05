import React from 'react';
import { cn } from '../../utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  className,
  hoverEffect = false,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        'bg-white border border-[#E5E7EB] rounded-xl shadow-subtle p-5 transition-all duration-200',
        hoverEffect && 'hover:shadow-card hover:border-gray-300',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
