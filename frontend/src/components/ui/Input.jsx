import React, { forwardRef } from 'react';

export const Input = forwardRef(function Input(
  { icon: Icon, className = '', wrapperClassName = '', ...props },
  ref
) {
  return (
    <div
      className={`relative flex items-center p-1 rounded-pill bg-[var(--surface)] shadow-neu-1 ${wrapperClassName}`}
    >
      <input
        ref={ref}
        className={`w-full h-10 rounded-pill bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--text-muted)] text-sm font-medium px-5 ${
          Icon ? 'pr-11' : ''
        } shadow-neu-inset border border-transparent focus:shadow-neu-focus focus:outline-none transition-all duration-200 ${className}`}
        {...props}
      />
      {Icon && (
        <Icon
          className="w-4 h-4 text-[var(--text)] absolute right-5 pointer-events-none"
          strokeWidth={2}
          aria-hidden="true"
        />
      )}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  { className = '', rows = 4, ...props },
  ref
) {
  return (
    <div className="p-1.5 rounded-[24px] bg-[var(--surface)] shadow-neu-1">
      <textarea
        ref={ref}
        rows={rows}
        className={`w-full rounded-[18px] bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--text-muted)] text-sm font-medium p-4 shadow-neu-inset border border-transparent focus:shadow-neu-focus focus:outline-none transition-all duration-200 resize-y ${className}`}
        {...props}
      />
    </div>
  );
});

export const Select = forwardRef(function Select(
  { children, className = '', ...props },
  ref
) {
  return (
    <div className="p-1 rounded-pill bg-[var(--surface)] shadow-neu-1">
      <select
        ref={ref}
        className={`w-full h-10 rounded-pill bg-[var(--surface)] text-[var(--text)] text-sm font-semibold px-5 shadow-neu-inset border border-transparent focus:shadow-neu-focus focus:outline-none transition-all duration-200 cursor-pointer ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  );
});
