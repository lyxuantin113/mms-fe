import React from 'react';

export interface SelectOption {
  value: string | number;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  wrapperClassName?: string;
  placeholderOption?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({
  label,
  error,
  options,
  wrapperClassName = '',
  placeholderOption,
  className = '',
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
      <select
        ref={ref}
        id={id}
        className={`w-full bg-dark-950 border border-dark-800 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-brand-500 transition-all duration-200 ${
          error ? 'border-red-900/50 focus:border-red-500' : ''
        } ${className}`}
        {...props}
      >
        {placeholderOption !== undefined && (
          <option value="">{placeholderOption}</option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="text-xs text-red-400 mt-1">{error}</p>
      )}
    </div>
  );
});

Select.displayName = 'Select';
export default Select;
