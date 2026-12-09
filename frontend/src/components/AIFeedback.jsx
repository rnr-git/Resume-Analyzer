import React, { useMemo, useState } from 'react';
import {
  Copy,
  Check,
  ArrowRight,
  Sparkles,
  Zap,
  TrendingUp,
  Award,
  ClipboardList,
} from 'lucide-react';
import { Card, Button, Tabs } from './ui';

const POWER_VERBS = [
  { group: 'Engineering', verbs: ['Architected', 'Engineered', 'Spearheaded', 'Implemented', 'Automated'] },
  { group: 'Optimization', verbs: ['Optimized', 'Accelerated', 'Streamlined', 'Reduced', 'Refactored'] },
  { group: 'Impact & AI', verbs: ['Trained', 'Deployed', 'Evaluated', 'Scaled', 'Integrated'] },
];

export default function AIFeedback({ aiFeedback = [] }) {
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedVerb, setCopiedVerb] = useState(null);
  const [impactFilter, setImpactFilter] = useState('all');

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  const handleCopyAll = () => {
    const allText = aiFeedback.map((item) => `• ${item.suggestion}`).join('\n');
    navigator.clipboard.writeText(allText);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1800);
  };

  const handleCopyVerb = (verb) => {
    navigator.clipboard.writeText(verb);
    setCopiedVerb(verb);
    setTimeout(() => setCopiedVerb(null), 1400);
  };

  const filteredFeedback = useMemo(() => {
    if (impactFilter === 'high') {
      return aiFeedback.filter((item) => item.impact?.toLowerCase() === 'high');
    }
    if (impactFilter === 'medium') {
      return aiFeedback.filter((item) => item.impact?.toLowerCase() !== 'high');
    }
    return aiFeedback;
  }, [aiFeedback, impactFilter]);

  return (
    <div className="space-y-6">
      {/* Bullet Point Enhancements Header + Filter */}
      {aiFeedback && aiFeedback.length > 0 && (
        <div className="space-y-5">
          <Card level={1} staggerIndex={0} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-neu-sm bg-[var(--surface)] shadow-neu-inset border border-[var(--border)]/60 flex items-center justify-center shrink-0 text-[var(--primary-strong)]">
                <Sparkles className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-[20px] font-bold text-[var(--text)] leading-tight">
                  Bullet Point Enhancements
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Replace passive phrasing with quantified, ATS-friendly impact statements.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Tabs
                variant="segmented"
                layoutId="tips-impact-filter"
                activeId={impactFilter}
                onChange={setImpactFilter}
                items={[
                  { id: 'all', label: `All (${aiFeedback.length})` },
                  { id: 'high', label: 'High Impact' },
                  { id: 'medium', label: 'Quick Wins' },
                ]}
              />
              <Button variant="primary" size="sm" onClick={handleCopyAll}>
                {copiedAll ? (
                  <>
                    <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                    <span>Copied All</span>
                  </>
                ) : (
                  <>
                    <ClipboardList className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                    <span>Copy All</span>
                  </>
                )}
              </Button>
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-5">
            {filteredFeedback.map((item, idx) => {
              const isHigh = item.impact?.toLowerCase() === 'high';
              const impactBadge = isHigh
                ? 'bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] border border-[var(--badge-success-border)] neu-single-pulse'
                : 'bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] border border-[var(--badge-warning-border)]';

              return (
                <Card
                  key={item.category + idx}
                  level={1}
                  hoverable
                  staggerIndex={idx + 1}
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-neu-sm bg-[var(--surface)] shadow-neu-inset flex items-center justify-center text-[var(--primary-strong)]">
                        <TrendingUp className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                      </div>
                      <h3 className="text-base font-bold text-[var(--text)]">{item.category}</h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-pill bg-[var(--track-inset-bg)] text-[11px] font-semibold text-[var(--text-muted)]">
                        + Action Verb &amp; Metric
                      </span>
                      <span className={`px-3 py-1 rounded-pill text-xs font-bold shadow-neu-1 ${impactBadge}`}>
                        {item.impact} Impact
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-stretch">
                    {/* Before */}
                    <div className="md:col-span-5 p-4 rounded-neu-card bg-[var(--badge-danger-bg)] border border-[var(--badge-danger-border)] shadow-neu-inset flex flex-col justify-between gap-2">
                      <span className="text-[11px] font-bold text-[var(--badge-danger-text)] uppercase tracking-wider">
                        Before (Weak Phrasing)
                      </span>
                      <p className="text-sm text-[var(--text)] line-through opacity-85 leading-relaxed">
                        &ldquo;{item.original}&rdquo;
                      </p>
                    </div>

                    <div className="md:col-span-1 flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full bg-[var(--surface)] shadow-neu-1 border border-[var(--card-border)] hidden md:flex items-center justify-center text-[var(--primary-strong)]">
                        <ArrowRight className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                      </div>
                    </div>

                    {/* After */}
                    <div className="md:col-span-5 p-4 rounded-neu-card bg-[var(--badge-success-bg)] border border-[var(--badge-success-border)] shadow-neu-inset flex flex-col justify-between gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[var(--badge-success-text)] uppercase tracking-wider flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                          <span>After (ATS Optimized)</span>
                        </span>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleCopy(item.suggestion, idx)}
                        >
                          {copiedIdx === idx ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[var(--primary-strong)]" strokeWidth={2.2} aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </Button>
                      </div>
                      <p className="text-sm font-semibold text-[var(--text)] leading-relaxed">
                        &ldquo;{item.suggestion}&rdquo;
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Power Action Verbs Bank */}
      <Card
        level={1}
        icon={Award}
        title="ATS Power Action Verbs"
        tag={copiedVerb ? `Copied "${copiedVerb}"` : 'Click any verb to copy'}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {POWER_VERBS.map((group) => (
            <div
              key={group.group}
              className="p-4 rounded-neu-card bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset space-y-2.5"
            >
              <span className="text-xs font-bold text-[var(--primary-strong)] uppercase tracking-wider block">
                {group.group}
              </span>
              <div className="flex flex-wrap gap-2">
                {group.verbs.map((verb) => (
                  <button
                    key={verb}
                    type="button"
                    onClick={() => handleCopyVerb(verb)}
                    className={`px-3 py-1 rounded-pill text-xs font-semibold transition-transform duration-150 hover:-translate-y-[1px] ${
                      copiedVerb === verb
                        ? 'bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] border border-[var(--badge-success-border)]'
                        : 'bg-[var(--surface)] text-[var(--text)] shadow-neu-1 border border-[var(--card-border)]'
                    }`}
                  >
                    {copiedVerb === verb ? `✓ ${verb}` : verb}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
