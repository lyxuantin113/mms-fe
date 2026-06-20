import React from 'react';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = React.memo(({
  title,
  subtitle,
  icon,
  actions,
  className = ''
}) => {
  return (
    <div className={`flex items-center justify-between flex-wrap gap-4 ${className}`}>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          {icon}
          {title}
        </h2>
        {subtitle && <p className="text-sm text-dark-400 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  );
});

PageHeader.displayName = 'PageHeader';
export default PageHeader;
