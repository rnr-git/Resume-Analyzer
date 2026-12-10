import React from 'react';

export default function Card({
  children,
  level = 1, // 1 | 2 | 3 | 'inset'
  radius = 'card', // 'card' (20px) | 'panel' (28px) | 'sm' (12px)
  icon: Icon,
  title,
  tag,
  className = '',
  padding = 'p-6',
  staggerIndex = null,
  hoverable = false,
  style,
  ...props
}) {
  const shadowClass = {
    1: 'shadow-neu-1',
    2: 'shadow-neu-2',
    3: 'shadow-neu-3',
    inset: 'shadow-neu-inset',
  }[level] || 'shadow-neu-1';

  const radiusClass = {
    sm: 'rounded-neu-sm',
    card: 'rounded-neu-card',
    panel: 'rounded-neu-panel',
  }[radius] || 'rounded-neu-card';

  const hasStagger = staggerIndex !== null && staggerIndex !== undefined;
  const animStyle = hasStagger
    ? { animationDelay: `${Math.min(staggerIndex, 4) * 35}ms`, ...style }
    : style;

  return (
    <div
      style={animStyle}
      className={`bg-[var(--surface)] text-[var(--text)] border border-[var(--card-border)] ${
        hasStagger ? 'neu-card-enter' : ''
      } ${
        hoverable ? 'transition-transform duration-150 ease-out hover:-translate-y-[2px]' : ''
      } ${shadowClass} ${radiusClass} ${padding} ${className}`}
      {...props}
    >
      {(Icon || title || tag) && (
        Icon ? (
          <div className="mb-4 space-y-3 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="w-10 h-10 rounded-neu-sm bg-[var(--surface)] shadow-neu-inset border border-[var(--border)]/60 flex items-center justify-center shrink-0 text-[var(--primary-strong)]">
                <Icon className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              </div>
              {tag && (
                <span className="px-2.5 py-1 rounded-pill bg-[var(--surface)] shadow-neu-1 border border-[var(--border)]/50 text-[11px] font-semibold text-[var(--text-muted)] shrink-0 whitespace-nowrap">
                  {tag}
                </span>
              )}
            </div>
            {title && (
              <h3 className="text-[16px] sm:text-[17px] font-semibold tracking-tight text-[var(--text)] leading-snug">
                {title}
              </h3>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 min-w-0">
            {title && (
              <h3 className="text-[16px] sm:text-[17px] font-semibold tracking-tight text-[var(--text)] leading-snug min-w-0">
                {title}
              </h3>
            )}
            {tag && (
              <span className="px-2.5 py-1 rounded-pill bg-[var(--surface)] shadow-neu-1 border border-[var(--border)]/50 text-[11px] font-semibold text-[var(--text-muted)] shrink-0 whitespace-nowrap">
                {tag}
              </span>
            )}
          </div>
        )
      )}
      {children}
    </div>
  );
}
