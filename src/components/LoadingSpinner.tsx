import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Đang xử lý yêu cầu...',
  size = 'md'
}) => {
  const spinnerSizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4'
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 p-6 animate-fade-in">
      <div className="relative flex items-center justify-center">
        {/* Outer glowing ring */}
        <div className="absolute w-12 h-12 rounded-full bg-[#0055A5]/15 animate-ping" />
        {/* Spinner ring in MobiFone Brand Blue */}
        <div
          className={`${spinnerSizes[size]} border-[#0055A5] border-t-transparent rounded-full animate-spin shadow-md`}
        />
      </div>
      {message && (
        <span className="text-xs font-semibold text-[#111111] tracking-wide">
          {message}
        </span>
      )}
    </div>
  );
};
