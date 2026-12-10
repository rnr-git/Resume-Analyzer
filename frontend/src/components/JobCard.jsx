import React, { memo } from 'react';
import { Building2, ArrowRight } from 'lucide-react';
import { Card, Button, SkillChip } from './ui';

function JobCard({ job, companyName, onViewDetails, staggerIndex = 0 }) {
  const pct = Math.round(job.match_percentage || 0);

  const badgeStyle =
    pct >= 75
      ? 'bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] border border-[var(--badge-success-border)]'
      : pct >= 50
      ? 'bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] border border-[var(--badge-warning-border)]'
      : 'bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)] border border-[var(--badge-danger-border)]';

  const matched = job.matched_skills || [];
  const missing =
    job.missing_skills && job.missing_skills.length > 0
      ? job.missing_skills
      : (job.required_skills || []).filter((s) => !matched.includes(s));

  const visibleMatched = matched.slice(0, 6);
  const visibleMissing = missing.slice(0, 5);

  return (
    <Card
      level={1}
      hoverable
      staggerIndex={staggerIndex}
      className="flex flex-col justify-between gap-5 h-full"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2.5 min-w-0">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-neu-sm bg-[var(--surface)] shadow-neu-inset border border-[var(--border)]/60 flex items-center justify-center shrink-0 text-[var(--primary-strong)]">
              <Building2 className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] sm:text-[16px] font-semibold text-[var(--text)] leading-snug break-words">
                {job.job_title}
              </h3>
              <p className="text-xs font-medium text-[var(--text-muted)] mt-0.5 truncate">
                {companyName || (job.domain ? `${job.domain} • ${job.experience_level || 'All levels'}` : 'Matched Role')}
              </p>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-pill text-xs font-bold shadow-neu-1 shrink-0 whitespace-nowrap ${badgeStyle}`}
          >
            {pct}% Match
          </span>
        </div>

        {job.match_reason && (
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            {job.match_reason}
          </p>
        )}

        {visibleMatched.length > 0 && (
          <div className="space-y-2">
            <span className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider block">
              Matched Skills ({matched.length})
            </span>
            <div className="flex flex-wrap gap-2">
              {visibleMatched.map((skill, idx) => (
                <SkillChip key={idx} skill={skill} status="matched" />
              ))}
            </div>
          </div>
        )}

        {visibleMissing.length > 0 && (
          <div className="space-y-2">
            <span className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider block">
              Missing Skills ({missing.length})
            </span>
            <div className="flex flex-wrap gap-2">
              {visibleMissing.map((skill, idx) => (
                <SkillChip key={idx} skill={skill} status="missing" />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--text-muted)]">
          {matched.length} matched • {missing.length} to learn
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onViewDetails && onViewDetails(job)}
        >
          <span>View details</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}

export default memo(JobCard);
