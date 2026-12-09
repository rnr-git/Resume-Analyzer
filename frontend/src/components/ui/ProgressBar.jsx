import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  sublabel,
  tone = 'primary', // 'primary' | 'warning' | 'danger' | 'auto'
  height = 'h-3.5',
  delay = 0,
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));

  let fillColor = 'bg-[var(--success)]';
  if (tone === 'warning' || (tone === 'auto' && pct >= 45 && pct < 75)) {
    fillColor = 'bg-[var(--warning)]';
  } else if (tone === 'danger' || (tone === 'auto' && pct < 45)) {
    fillColor = 'bg-[var(--danger)]';
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {(label || sublabel) && (
        <div className="flex items-center justify-between gap-2 text-sm">
          {label && <span className="font-semibold text-[var(--text)]">{label}</span>}
          {sublabel && <span className="font-semibold text-[var(--text-muted)]">{sublabel}</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label || 'Progress'}
        className={`w-full ${height} rounded-pill bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset p-[3px] overflow-hidden`}
      >
        <motion.div
          initial={prefersReduced ? { width: `${pct}%`, opacity: 0 } : { width: '0%' }}
          animate={prefersReduced ? { width: `${pct}%`, opacity: 1 } : { width: `${pct}%` }}
          transition={
            prefersReduced
              ? { duration: 0.2 }
              : {
                  duration: 0.38,
                  delay,
                  ease: [0.34, 1.25, 0.64, 1],
                }
          }
          className={`h-full rounded-pill ${fillColor} shadow-neu-1`}
        />
      </div>
    </div>
  );
}
