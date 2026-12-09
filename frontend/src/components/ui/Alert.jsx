import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

export default function Alert({
  variant = 'success', // 'success' | 'warning' | 'error'
  title,
  children,
  className = '',
}) {
  const config = {
    success: {
      bg: 'bg-[var(--badge-success-bg)] border border-[var(--badge-success-border)] text-[var(--badge-success-text)]',
      Icon: CheckCircle2,
    },
    warning: {
      bg: 'bg-[var(--badge-warning-bg)] border border-[var(--badge-warning-border)] text-[var(--badge-warning-text)]',
      Icon: AlertTriangle,
    },
    error: {
      bg: 'bg-[var(--badge-danger-bg)] border border-[var(--badge-danger-border)] text-[var(--badge-danger-text)]',
      Icon: XCircle,
    },
  }[variant] || {
    bg: 'bg-[var(--badge-success-bg)] border border-[var(--badge-success-border)] text-[var(--badge-success-text)]',
    Icon: CheckCircle2,
  };

  const { bg, Icon } = config;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-pill px-5 py-3 shadow-neu-1 ${bg} ${className}`}
    >
      <Icon className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
      <div className="text-sm font-semibold leading-snug">
        {title && <span className="font-bold mr-1.5">{title}:</span>}
        <span>{children}</span>
      </div>
    </div>
  );
}
