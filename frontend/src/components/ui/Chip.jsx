import React from 'react';
import { Check, X, AlertCircle } from 'lucide-react';

export function Chip({
  children,
  state = 'default', // 'default' | 'selected' | 'disabled'
  onClick,
  className = '',
  icon: CustomIcon,
  ...props
}) {
  const base =
    'inline-flex items-center gap-1.5 rounded-pill px-3.5 py-1.5 text-xs font-semibold transition-transform duration-150 ease-out select-none';

  let stateClasses = '';
  if (state === 'disabled') {
    stateClasses = 'bg-[var(--disabled-bg)] text-[var(--disabled-text)] shadow-none cursor-not-allowed';
  } else if (state === 'selected') {
    stateClasses = 'bg-[var(--primary)] text-[var(--primary-text)] shadow-neu-inset cursor-pointer';
  } else {
    stateClasses = 'bg-[var(--surface)] text-[var(--text)] shadow-neu-1';
    if (onClick) stateClasses += ' cursor-pointer hover:-translate-y-[1px] active:translate-y-0';
  }

  if (onClick && state !== 'disabled') {
    return (
      <button type="button" onClick={onClick} className={`${base} ${stateClasses} ${className}`} {...props}>
        {state === 'selected' && !CustomIcon && (
          <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
        )}
        {CustomIcon && <CustomIcon className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />}
        <span>{children}</span>
      </button>
    );
  }

  return (
    <span className={`${base} ${stateClasses} ${className}`} {...props}>
      {state === 'selected' && !CustomIcon && (
        <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
      )}
      {CustomIcon && <CustomIcon className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}

export function SkillChip({ skill, status = 'matched', className = '' }) {
  const styles = {
    matched: {
      bg: 'bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] border border-[var(--badge-success-border)]',
      Icon: Check,
    },
    missing: {
      bg: 'bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)] border border-[var(--badge-danger-border)]',
      Icon: X,
    },
    partial: {
      bg: 'bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] border border-[var(--badge-warning-border)]',
      Icon: AlertCircle,
    },
  };

  const { bg, Icon } = styles[status] || styles.matched;

  return (
    <span
      className={`inline-flex items-center justify-center gap-1.5 h-7 rounded-pill px-3 text-xs font-semibold leading-none whitespace-nowrap shadow-neu-1 ${bg} ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
      <span>{skill}</span>
    </span>
  );
}
