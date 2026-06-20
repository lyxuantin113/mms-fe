import React from 'react';

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  fullPage?: boolean;
}

export const Spinner: React.FC<SpinnerProps> = React.memo(({
  size = 'md',
  label,
  fullPage = false
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-8 h-8 border-4',
    lg: 'w-10 h-10 border-4'
  };

  const spinnerMarkup = (
    <div className="flex flex-col items-center gap-3">
      <div className={`${sizeClasses[size]} border-brand-500 border-t-transparent rounded-full animate-spin`} />
      {label && <p className="text-sm text-dark-400">{label}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-950">
        {spinnerMarkup}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-8 w-full">
      {spinnerMarkup}
    </div>
  );
});

Spinner.displayName = 'Spinner';
export default Spinner;
