import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  const prefersReduced = useReducedMotion();

  const sizeClasses = {
    sm: 'h-9 px-4 text-xs',
    md: 'h-[44px] px-6 text-sm',
    lg: 'h-12 px-7 text-base',
  }[size] || 'h-[44px] px-6 text-sm';

  let variantClasses = '';
  if (disabled) {
    variantClasses =
      'bg-[var(--disabled-bg)] text-[var(--disabled-text)] shadow-none cursor-not-allowed';
  } else if (variant === 'primary') {
    variantClasses = 'bg-[var(--primary)] text-[var(--primary-text)] shadow-neu-1';
  } else if (variant === 'secondary') {
    variantClasses =
      'bg-[var(--surface)] text-[var(--text)] border border-[var(--card-border)] shadow-neu-1';
  } else if (variant === 'ghost') {
    variantClasses = 'bg-transparent text-[var(--text-muted)] hover:text-[var(--text)]';
  }

  const hoverAnim =
    disabled || prefersReduced
      ? undefined
      : {
          y: -2,
          boxShadow: 'var(--shadow-level-2)',
        };

  const tapAnim =
    disabled || prefersReduced
      ? undefined
      : {
          y: 0,
          boxShadow: 'var(--shadow-inset)',
        };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={hoverAnim}
      whileTap={tapAnim}
      transition={{ type: 'spring', stiffness: 460, damping: 28 }}
      className={`inline-flex items-center justify-center gap-2 rounded-pill font-semibold transition-colors duration-200 select-none focus-visible:shadow-neu-focus ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
