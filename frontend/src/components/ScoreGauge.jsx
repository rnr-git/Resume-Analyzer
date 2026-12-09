import React, { memo, useEffect, useId, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { TrendingUp, Target, ShieldAlert } from 'lucide-react';

function ScoreGauge({ score = 0, label = 'ATS Score', size = 216 }) {
  const prefersReduced = useReducedMotion();
  const uid = useId();
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));

  const scoreRef = useRef(null);
  const arcRef = useRef(null);

  const strokeWidth = 15;
  const radius = (size - strokeWidth) / 2 - 6;
  const circumference = 2 * Math.PI * radius;

  const getColorForScore = (val) => {
    if (val < 50) return 'var(--danger)';
    if (val < 75) return 'var(--warning)';
    return 'var(--success)';
  };

  const getGlowForScore = (val) => {
    if (val < 50) return 'rgba(248, 113, 113, 0.24)';
    if (val < 75) return 'rgba(245, 206, 98, 0.24)';
    return 'rgba(110, 231, 183, 0.26)';
  };

  useEffect(() => {
    const targetOffset = circumference - (clamped / 100) * circumference;

    if (prefersReduced) {
      if (scoreRef.current) scoreRef.current.textContent = String(Math.round(clamped));
      if (arcRef.current) {
        arcRef.current.style.strokeDashoffset = String(targetOffset);
        arcRef.current.style.stroke = getColorForScore(clamped);
      }
      return;
    }

    const duration = 380;
    const startTime = performance.now();
    let frameId;

    if (arcRef.current) {
      arcRef.current.style.willChange = 'stroke-dashoffset';
    }

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentVal = eased * clamped;
      const offset = circumference - (currentVal / 100) * circumference;

      // Batch DOM writes inside rAF without triggering React re-renders
      if (scoreRef.current) {
        scoreRef.current.textContent = String(Math.round(currentVal));
      }
      if (arcRef.current) {
        arcRef.current.style.strokeDashoffset = String(offset);
        arcRef.current.style.stroke = getColorForScore(currentVal);
      }

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else if (arcRef.current) {
        arcRef.current.style.willChange = 'auto';
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [clamped, circumference, prefersReduced]);

  let badgeClass = 'bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] border border-[var(--badge-success-border)]';
  let statusText = 'Strong Match';
  let StatusIcon = Target;
  let grade = 'A';
  if (clamped >= 90) grade = 'A+';
  else if (clamped >= 80) grade = 'A';
  else if (clamped >= 75) grade = 'B+';
  else if (clamped >= 60) grade = 'B';
  else if (clamped >= 50) grade = 'C+';
  else grade = 'C';

  if (clamped < 50) {
    badgeClass = 'bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)] border border-[var(--badge-danger-border)]';
    statusText = 'Needs Work';
    StatusIcon = ShieldAlert;
  } else if (clamped < 75) {
    badgeClass = 'bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] border border-[var(--badge-warning-border)]';
    statusText = 'Good Potential';
    StatusIcon = TrendingUp;
  }

  const pointsToTarget = Math.max(0, Math.round(75 - clamped));
  const ticks = Array.from({ length: 24 });

  return (
    <div className="flex flex-col items-center justify-between gap-4 w-full">
      <div className="w-full flex items-center justify-between px-1">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          ATS Index
        </span>
        <span className={`px-2.5 py-0.5 rounded-pill text-xs font-bold shadow-neu-1 ${badgeClass}`}>
          Grade {grade}
        </span>
      </div>

      <div
        role="meter"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        style={{
          width: size,
          height: size,
          boxShadow: `var(--shadow-inset), 0 0 24px ${getGlowForScore(clamped)}`,
        }}
        className="relative rounded-full bg-[var(--track-inset-bg)] border border-[var(--card-border)] flex items-center justify-center"
      >
        {/* Subtle rotating outer accent ring */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
            style={{
              width: size - 10,
              height: size - 10,
              borderColor: getColorForScore(clamped),
            }}
            className="absolute rounded-full border border-dashed opacity-20 pointer-events-none"
          />
        )}

        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="transform -rotate-90"
        >
          <defs>
            <filter id={`ring-glow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {ticks.map((_, i) => {
            const angle = (i / ticks.length) * 360;
            const isMajor = i % 6 === 0;
            return (
              <line
                key={i}
                x1={size / 2}
                y1={isMajor ? 4 : 6}
                x2={size / 2}
                y2={isMajor ? 10 : 9}
                stroke="var(--text-muted)"
                strokeOpacity={isMajor ? 0.5 : 0.25}
                strokeWidth={isMajor ? 2 : 1}
                transform={`rotate(${angle} ${size / 2} ${size / 2})`}
              />
            );
          })}

          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="var(--border)"
            strokeOpacity="0.4"
            strokeWidth={strokeWidth}
          />
          <circle
            ref={arcRef}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={getColorForScore(clamped)}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={prefersReduced ? circumference - (clamped / 100) * circumference : circumference}
            filter={`url(#ring-glow-${uid})`}
          />
        </svg>

        <motion.div
          initial={prefersReduced ? false : { scale: 0.92, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          style={{ width: size - strokeWidth * 2 - 34, height: size - strokeWidth * 2 - 34 }}
          className="absolute rounded-full bg-[var(--surface)] border border-[var(--card-border)] shadow-neu-1 flex flex-col items-center justify-center text-center"
        >
          <div className="flex items-baseline gap-0.5">
            <span ref={scoreRef} className="text-[42px] font-bold leading-none text-[var(--text)]">
              {prefersReduced ? Math.round(clamped) : 0}
            </span>
            <span className="text-xs font-bold text-[var(--text-muted)]">/100</span>
          </div>
          <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mt-1">
            {label}
          </span>
        </motion.div>
      </div>

      <div className="w-full space-y-3 pt-1">
        <div className="flex justify-center">
          <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-pill text-xs font-bold shadow-neu-1 ${badgeClass}`}>
            <StatusIcon className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
            <span>{statusText}</span>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-center pt-1">
          <div className="p-2 rounded-neu-sm bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset">
            <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase block">Target</span>
            <span className="text-xs font-bold text-[var(--text)]">75+ pts</span>
          </div>
          <div className="p-2 rounded-neu-sm bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset">
            <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase block">
              {pointsToTarget > 0 ? 'To Target' : 'Status'}
            </span>
            <span className="text-xs font-bold text-[var(--text)]">
              {pointsToTarget > 0 ? `+${pointsToTarget} pts` : 'ATS Ready'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(ScoreGauge);
