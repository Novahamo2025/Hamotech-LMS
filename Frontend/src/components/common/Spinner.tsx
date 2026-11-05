import React from 'react';
import { Loader2 } from 'lucide-react';

export const Spinner: React.FC<{ size?: 'sm' | 'md' | 'lg'; text?: string }> = ({
  size = 'md',
  text,
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className="flex flex-col items-center justify-center py-10 gap-3">
      <Loader2 className={`${sizeClasses[size]} animate-spin text-[#D92332]`} />
      {text && <p className="text-xs font-medium text-[#737B88] animate-pulse">{text}</p>}
    </div>
  );
};
