import React from 'react';
import { AlertTriangle, CheckCircle } from 'lucide-react';

export interface AlertProps {
  type?: 'success' | 'error';
  message: string;
  action?: React.ReactNode;
  className?: string;
  variant?: 'inline' | 'block';
}

export const Alert: React.FC<AlertProps> = React.memo(({
  type = 'error',
  message,
  action,
  className = '',
  variant = 'inline'
}) => {
  const isError = type === 'error';
  
  const styleClasses = isError
    ? 'bg-red-950/40 border-red-900/30 text-red-400'
    : 'bg-green-950/40 border-green-900/30 text-green-400';

  if (variant === 'block') {
    return (
      <div className={`border rounded-2xl p-6 text-center flex flex-col items-center justify-center gap-2 ${styleClasses} ${className}`}>
        <p className="font-semibold text-sm md:text-base">{message}</p>
        {action && <div className="mt-1">{action}</div>}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 border px-4 py-3 rounded-xl text-xs font-medium ${styleClasses} ${className}`}>
      {isError ? (
        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
      ) : (
        <CheckCircle className="w-4 h-4 flex-shrink-0" />
      )}
      <div className="flex-1 text-left">{message}</div>
      {action && <div>{action}</div>}
    </div>
  );
});

Alert.displayName = 'Alert';
export default Alert;
