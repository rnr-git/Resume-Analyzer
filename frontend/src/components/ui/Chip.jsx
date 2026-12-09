import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, X, AlertCircle } from 'lucide-react';

export function Chip({
  children,
  state = 'default', // 'default' | 'selected' | 'disabled'
  onClick,
  className = '',
  icon: CustomIcon,
  ...props
}) {
  const prefersReduced = useReducedMotion();
  const base =
    'inline-flex items-center gap-1.5 rounded-pill px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 select-none';

  let stateClasses = '';
  if (state === 'disabled') {
    stateClasses = 'bg-[var(--disabled-bg)] text-[var(--disabled-text)] shadow-none cursor-not-allowed';
  } else if (state === 'selected') {
    stateClasses = 'bg-[var(--primary)] text-[var(--primary-text)] shadow-neu-inset cursor-pointer';
  } else {
    stateClasses = 'bg-[var(--surface)] text-[var(--text)] shadow-neu-1';
    if (onClick) stateClasses += ' cursor-pointer';
  }

  if (onClick && state !== 'disabled') {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        whileHover={prefersReduced ? undefined : { y: -2 }}
        whileTap={prefersReduced ? undefined : { y: 0, boxShadow: 'var(--shadow-inset)' }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className={`${base} ${stateClasses} ${className}`}
        {...props}
      >
        {state === 'selected' && !CustomIcon && (
          <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
        )}
        {CustomIcon && <CustomIcon className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />}
        <span>{children}</span>
      </motion.button>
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

export function SkillChip({ skill, status = 'matched', delay = 0, className = '' }) {
  const prefersReduced = useReducedMotion();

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
    <motion.span
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
      animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      transition={{
        duration: 0.24,
        delay,
        ease: 'easeOut',
      }}
      className={`inline-flex items-center justify-center gap-1.5 h-7 rounded-pill px-3 text-xs font-semibold leading-none whitespace-nowrap shadow-neu-1 ${bg} ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
      <span>{skill}</span>
    </motion.span>
  );
}
