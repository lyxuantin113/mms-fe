import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  wrapperClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  icon,
  className = '',
  wrapperClassName = '',
  id,
  ...props
}, ref) => {
  return (
    <div className={`space-y-1 ${wrapperClassName}`}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-dark-300">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-500 flex items-center justify-center pointer-events-none">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          id={id}
          className={`w-full bg-dark-950/60 border border-dark-800 rounded-xl py-2.5 text-sm text-white focus:border-brand-500 focus:outline-none transition-all duration-200 placeholder:text-dark-600 ${
            icon ? 'pl-11' : 'px-3'
          } ${error ? 'border-red-900/50 focus:border-red-500' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs text-red-400 mt-1">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
