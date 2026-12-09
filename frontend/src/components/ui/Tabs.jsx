import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function Tabs({
  items = [],
  activeId,
  onChange,
  variant = 'segmented', // 'segmented' | 'underline'
  className = '',
  layoutId,
}) {
  const autoId = useId();
  const pillId = layoutId || `tab-pill-${autoId}`;
  const prefersReduced = useReducedMotion();

  const slideTransition = prefersReduced
    ? { duration: 0.2 }
    : { duration: 0.3, ease: 'easeOut' };

  if (variant === 'underline') {
    return (
      <div
        role="tablist"
        className={`inline-flex flex-col gap-1.5 overflow-x-auto max-w-full ${className}`}
      >
        <div className="flex items-center gap-6 px-2">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => onChange(item.id)}
                className={`relative pb-2 pt-1 inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap transition-colors duration-200 ${
                  isActive ? 'text-[var(--text)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {Icon && <Icon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />}
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId={pillId}
                    transition={slideTransition}
                    className="absolute left-0 right-0 -bottom-[2px] h-[5px] rounded-pill bg-[var(--primary)] shadow-neu-1"
                  />
                )}
              </button>
            );
          })}
        </div>
        <div className="h-[4px] w-full rounded-pill bg-[var(--track-bg)] shadow-neu-inset" />
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={`inline-flex items-center gap-1.5 p-1.5 rounded-pill bg-[var(--track-bg)] shadow-neu-inset overflow-x-auto max-w-full ${className}`}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            role="tab"
            aria-selected={isActive}
            type="button"
            onClick={() => onChange(item.id)}
            className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-pill text-sm font-semibold whitespace-nowrap transition-colors duration-200 ${
              isActive
                ? 'text-[var(--primary-text)]'
                : 'text-[var(--text)]/75 hover:text-[var(--text)]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={pillId}
                transition={slideTransition}
                className="absolute inset-0 rounded-pill bg-[var(--primary)] shadow-neu-1 z-0"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-2">
              {Icon && <Icon className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />}
              <span>{item.label}</span>
              {item.badge != null && (
                <span className="px-2 py-0.5 rounded-pill text-[11px] font-bold bg-[var(--surface)] text-[var(--text)] shadow-neu-1">
                  {item.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
