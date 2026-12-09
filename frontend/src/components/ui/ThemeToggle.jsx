import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle({ isDark, onToggle, className = '' }) {
  const prefersReduced = useReducedMotion();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={onToggle}
      className={`relative inline-flex items-center w-16 h-9 rounded-pill bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset p-1 transition-colors duration-400 cursor-pointer ${className}`}
    >
      <span className="flex items-center justify-between w-full px-1.5 text-[var(--text-muted)] pointer-events-none">
        <Sun className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
        <Moon className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
      </span>
      <motion.span
        animate={{ x: isDark ? 28 : 0 }}
        transition={
          prefersReduced
            ? { duration: 0.2 }
            : { type: 'spring', stiffness: 420, damping: 28 }
        }
        className={`absolute top-1 left-1 w-7 h-7 rounded-full bg-[var(--surface)] shadow-neu-1 flex items-center justify-center ${
          isDark ? 'text-[var(--primary)]' : 'text-[var(--text)]'
        }`}
      >
        {isDark ? (
          <Moon className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
        ) : (
          <Sun className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
        )}
      </motion.span>
    </button>
  );
}
