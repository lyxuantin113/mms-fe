import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glowColor?: 'brand' | 'indigo' | 'emerald' | 'amber' | 'none';
  icon?: React.ReactNode;
  iconBgColor?: string;
  title?: string;
  value?: string | number;
}

export const Card: React.FC<CardProps> = React.memo(({
  children,
  glowColor = 'none',
  icon,
  iconBgColor = '',
  title,
  value,
  className = '',
  ...props
}) => {
  const glowClasses = {
    brand: 'bg-brand-600/5',
    indigo: 'bg-indigo-600/5',
    emerald: 'bg-emerald-600/5',
    amber: 'bg-amber-600/5',
    none: ''
  };

  return (
    <div 
      className={`bg-dark-900 border border-dark-800 rounded-2xl p-6 relative overflow-hidden ${className}`}
      {...props}
    >
      {/* KPI Style Card layout if title & value are provided */}
      {title !== undefined || value !== undefined ? (
        <div className="flex items-center gap-4">
          {icon && (
            <div className={`p-3.5 rounded-xl border ${iconBgColor}`}>
              {icon}
            </div>
          )}
          <div>
            {title && <span className="text-xs font-semibold text-dark-400 block mb-1 uppercase tracking-wider">{title}</span>}
            {value !== undefined && <span className="text-2xl font-bold text-white">{value}</span>}
          </div>
        </div>
      ) : (
        children
      )}

      {/* Decorative Glow */}
      {glowColor !== 'none' && (
        <div className={`absolute right-0 bottom-0 w-24 h-24 rounded-full blur-2xl pointer-events-none ${glowClasses[glowColor]}`} />
      )}
    </div>
  );
});

Card.displayName = 'Card';
export default Card;
