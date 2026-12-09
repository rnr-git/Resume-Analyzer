import React, { memo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Clock, ExternalLink, BookOpen, ChevronDown } from 'lucide-react';
import { Card } from './ui';

function SkillGapCard({ item, staggerIndex = 0 }) {
  const [expanded, setExpanded] = useState(true);
  const prefersReduced = useReducedMotion();

  const priorityStyle =
    item.priority === 'High'
      ? 'bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)] border border-[var(--badge-danger-border)] neu-single-pulse'
      : item.priority === 'Medium'
      ? 'bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] border border-[var(--badge-warning-border)]'
      : 'bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] border border-[var(--badge-success-border)]';

  return (
    <Card
      level={1}
      hoverable
      staggerIndex={staggerIndex}
      className="flex flex-col justify-between gap-4 h-full"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-neu-sm bg-[var(--surface)] shadow-neu-inset border border-[var(--border)]/60 flex items-center justify-center shrink-0 text-[var(--primary-strong)]">
              <BookOpen className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h4 className="text-[17px] font-semibold text-[var(--text)] truncate">
                {item.skill}
              </h4>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] mt-0.5">
                <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{item.estimated_time}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className={`px-3 py-1 rounded-pill text-xs font-bold shadow-neu-1 ${priorityStyle}`}>
              {item.priority}
            </span>
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              aria-expanded={expanded}
              aria-label={expanded ? `Collapse ${item.skill} resources` : `Expand ${item.skill} resources`}
              className="w-8 h-8 rounded-full bg-[var(--surface)] shadow-neu-1 border border-[var(--card-border)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ease-out ${expanded ? 'rotate-180' : 'rotate-0'}`}
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          {item.why_it_matters}
        </p>
      </div>

      {/* CSS Grid 0fr -> 1fr expand/collapse (zero height animation layout thrashing) */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
          expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-2 pt-3 border-t border-[var(--border)]">
            <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider block">
              Learning Resources
            </span>
            <div className="flex flex-col gap-2">
              {(item.resources || []).slice(0, 3).map((res, idx) => (
                <motion.a
                  key={idx}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -8 }}
                  animate={prefersReduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.22,
                    delay: prefersReduced ? 0 : idx * 0.05,
                    ease: 'easeOut',
                  }}
                  className="neu-btn-press relative flex items-center justify-between gap-2 px-4 py-2.5 rounded-pill bg-[var(--surface)] border border-[var(--card-border)] transition-transform duration-200 ease-out hover:-translate-y-[2px] active:translate-y-0 group"
                >
                  <span aria-hidden="true" className="neu-layer-raised pointer-events-none absolute inset-0 rounded-pill shadow-neu-1 transition-opacity duration-200" />
                  <span aria-hidden="true" className="neu-layer-inset pointer-events-none absolute inset-0 rounded-pill shadow-neu-inset opacity-0 transition-opacity duration-150" />
                  <div className="relative z-10 min-w-0">
                    <span className="text-xs font-semibold text-[var(--text)] group-hover:text-[var(--primary-strong)] block truncate">
                      {res.platform} — {res.title}
                    </span>
                  </div>
                  <div className="relative z-10 flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2.5 py-0.5 rounded-pill text-[11px] font-bold border ${
                        res.cost === 'free'
                          ? 'bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] border-[var(--badge-success-border)]'
                          : 'bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] border-[var(--badge-warning-border)]'
                      }`}
                    >
                      {res.cost}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--primary-strong)]" strokeWidth={2} aria-hidden="true" />
                  </div>
                </motion.a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default memo(SkillGapCard);
