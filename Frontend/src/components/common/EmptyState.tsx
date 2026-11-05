import React from 'react';
import { Button } from './Button';
import { HelpCircle } from 'lucide-react';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionText,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-white border border-[#E5E7EB] rounded-xl my-4">
      <div className="w-12 h-12 rounded-full bg-red-50 text-[#D92332] flex items-center justify-center mb-3">
        {icon || <HelpCircle className="w-6 h-6" />}
      </div>
      <h4 className="text-base font-semibold text-[#20242B]">{title}</h4>
      <p className="text-sm text-[#737B88] max-w-sm mt-1 mb-4">{description}</p>
      {actionText && onAction && (
        <Button onClick={onAction} size="sm">
          {actionText}
        </Button>
      )}
    </div>
  );
};
