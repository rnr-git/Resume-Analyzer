import React from 'react';
import {
  CheckCircle2,
  XCircle,
  Briefcase,
  BarChart3,
  User,
  FileText,
  ArrowRight,
  Lightbulb,
  Zap,
  Layers,
  Link2,
  FileCheck2,
  Mail,
  Phone,
} from 'lucide-react';
import ScoreGauge from './ScoreGauge';
import JobCard from './JobCard';
import SkillGapCard from './SkillGapCard';
import { Card, ProgressBar, SkillChip, Alert, Button } from './ui';

export default function ATSDashboard({
  atsResult,
  parsedResume,
  skillGap,
  jobRecommendations = [],
  fileUrl,
  fileType,
  filename,
  onNavigateTab,
  onSelectJob,
}) {
  if (!atsResult) return null;

  const { ats_score, score_breakdown = {}, matched_keywords = [], missing_keywords = [] } = atsResult;
  const bestMatchPct =
    jobRecommendations.length > 0 ? Math.round(jobRecommendations[0].match_percentage || 0) : 0;

  const breakdownRows = [
    {
      label: 'Skills Match (Must-Have 2x)',
      hint: 'Weighted match of required & preferred skills',
      icon: Zap,
      val: score_breakdown.skills_match || 0,
      max: 40,
    },
    {
      label: 'Experience & Project Relevance',
      hint: 'Semantic fit to target job responsibilities',
      icon: Briefcase,
      val: score_breakdown.experience_relevance || 0,
      max: 20,
    },
    {
      label: 'Section Completeness',
      hint: 'Summary, skills, experience, projects & education',
      icon: Layers,
      val: score_breakdown.section_completeness || 0,
      max: 15,
    },
    {
      label: 'Contact Info & Links',
      hint: 'Email, phone, LinkedIn & GitHub profile links',
      icon: Link2,
      val: score_breakdown.contact_links || 0,
      max: 10,
    },
    {
      label: 'Formatting & Readability',
      hint: 'Length, bullet structure, action verbs & metrics',
      icon: FileCheck2,
      val: score_breakdown.formatting_readability || 0,
      max: 15,
    },
  ];

  const topJobs = jobRecommendations.slice(0, 3);
  const topImprovements = (skillGap?.skills_to_improve || []).slice(0, 4);
  const resumeTips = skillGap?.resume_tips || [];

  const candidateName = parsedResume?.name || 'Candidate';
  const candidateInitials = candidateName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'C';

  return (
    <div className="space-y-6">
      {/* Row 1: ScoreGauge + 3 Stat Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card level={2} radius="panel" staggerIndex={0} className="lg:col-span-4 flex flex-col items-center justify-center py-8">
          <ScoreGauge score={ats_score} label="ATS Score" />
        </Card>

        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Card level={1} hoverable staggerIndex={1} icon={CheckCircle2} title="Matched Skills" tag="Verified" className="flex flex-col justify-between">
            <div>
              <div className="text-[36px] font-bold text-[var(--text)] leading-none">
                {matched_keywords.length}
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-2">
                Role keywords detected in your resume.
              </p>
            </div>
            <div className="pt-4">
              <ProgressBar
                value={matched_keywords.length}
                max={Math.max(1, matched_keywords.length + missing_keywords.length)}
                tone="primary"
                height="h-2.5"
                delay={0.07}
              />
            </div>
          </Card>

          <Card level={1} hoverable staggerIndex={2} icon={XCircle} title="Missing Skills" tag="To Learn" className="flex flex-col justify-between">
            <div>
              <div className="text-[36px] font-bold text-[var(--text)] leading-none">
                {missing_keywords.length}
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-2">
                Target role skills missing from your profile.
              </p>
            </div>
            <div className="pt-4">
              <ProgressBar
                value={missing_keywords.length}
                max={Math.max(1, matched_keywords.length + missing_keywords.length)}
                tone="danger"
                height="h-2.5"
                delay={0.14}
              />
            </div>
          </Card>

          <Card level={1} hoverable staggerIndex={3} icon={Briefcase} title="Best Job Match" tag="Top Role" className="flex flex-col justify-between">
            <div>
              <div className="text-[36px] font-bold text-[var(--text)] leading-none">
                {bestMatchPct}%
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-2 truncate">
                {jobRecommendations[0]?.job_title || 'No role matched yet'}
              </p>
            </div>
            <div className="pt-4">
              <ProgressBar value={bestMatchPct} max={100} tone="auto" height="h-2.5" delay={0.21} />
            </div>
          </Card>
        </div>
      </div>

      {/* Row 2: Score Breakdown + Matched/Missing Keywords */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card level={1} staggerIndex={4} icon={BarChart3} title="Score Breakdown" tag="100 Points" className="lg:col-span-7 space-y-4">
          <div className="space-y-3">
            {breakdownRows.map((row, idx) => {
              const RowIcon = row.icon;
              const pct = Math.round((row.val / row.max) * 100);
              const badgeCls =
                pct >= 75
                  ? 'bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] border-[var(--badge-success-border)]'
                  : pct >= 45
                    ? 'bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] border-[var(--badge-warning-border)]'
                    : 'bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)] border-[var(--badge-danger-border)]';

              const candidateName = parsedResume?.name || 'Candidate';
  const candidateInitials = candidateName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'C';

  return (
                <div
                  key={row.label}
                  className="p-3.5 rounded-neu-card bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-neu-sm bg-[var(--surface)] shadow-neu-1 border border-[var(--card-border)] flex items-center justify-center shrink-0 text-[var(--primary-strong)]">
                        <RowIcon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[var(--text)] truncate">
                          {row.label}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">
                          {row.hint}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold text-[var(--text)]">
                        {row.val} <span className="text-[var(--text-muted)] font-medium">/ {row.max}</span>
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-pill text-[11px] font-bold border ${badgeCls}`}>
                        {pct}%
                      </span>
                    </div>
                  </div>

                  <ProgressBar
                    value={row.val}
                    max={row.max}
                    tone="auto"
                    height="h-2.5"
                    delay={idx * 0.06}
                  />
                </div>
              );
            })}
          </div>
        </Card>

        <Card level={1} staggerIndex={5} title="Candidate & Keywords" tag="Profile" className="lg:col-span-5 space-y-5">
          {parsedResume && (
            <div className="space-y-3">
              {/* Catchy Candidate Identity Spotlight */}
              <div className="p-4 rounded-neu-card bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-[var(--badge-success-bg)] border border-[var(--badge-success-border)] text-[var(--badge-success-text)] shadow-neu-1 flex items-center justify-center font-bold text-base shrink-0">
                  {candidateInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-lg font-bold tracking-tight bg-gradient-to-r from-[#E9ECF2] via-[#E9ECF2] to-[#8FE3C8] bg-clip-text text-transparent truncate">
                      {candidateName}
                    </h4>
                  </div>
                  <span className="text-[11px] font-semibold text-[var(--primary)] uppercase tracking-wider">
                    Verified Candidate Profile
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-neu-sm bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset flex items-center gap-2.5 min-w-0">
                  <Mail className="w-4 h-4 text-[var(--primary-strong)] shrink-0" strokeWidth={2} aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-[var(--text-muted)] font-semibold uppercase block">Email</span>
                    <span className="font-semibold text-[var(--text)] truncate block">{parsedResume.email}</span>
                  </div>
                </div>
                <div className="p-3 rounded-neu-sm bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset flex items-center gap-2.5 min-w-0">
                  <Phone className="w-4 h-4 text-[var(--primary-strong)] shrink-0" strokeWidth={2} aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-[var(--text-muted)] font-semibold uppercase block">Phone</span>
                    <span className="font-semibold text-[var(--text)] truncate block">{parsedResume.phone}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider block">
              Matched Keywords ({matched_keywords.length})
            </span>
            <div className="flex flex-wrap gap-2">
              {matched_keywords.length > 0 ? (
                matched_keywords.map((kw, i) => (
                  <SkillChip key={i} skill={kw} status="matched" delay={i * 0.03} />
                ))
              ) : (
                <span className="text-xs text-[var(--text-muted)]">No direct keyword matches yet.</span>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider block">
              Missing Keywords ({missing_keywords.length})
            </span>
            <div className="flex flex-wrap gap-2">
              {missing_keywords.length > 0 ? (
                missing_keywords.map((kw, i) => (
                  <SkillChip
                    key={i}
                    skill={kw}
                    status="missing"
                    delay={(matched_keywords.length + i) * 0.03}
                  />
                ))
              ) : (
                <span className="text-xs font-semibold text-[var(--primary-strong)]">All target keywords covered!</span>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Row 3: Top Job Matches */}
      {topJobs.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[28px] font-bold text-[var(--text)]">Top Job Matches</h2>
            {onNavigateTab && (
              <Button variant="secondary" size="sm" onClick={() => onNavigateTab('jobs')}>
                <span>View all ({jobRecommendations.length})</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {topJobs.map((job, idx) => (
              <JobCard
                key={idx}
                job={job}
                staggerIndex={idx}
                onViewDetails={(j) => {
                  if (onSelectJob) onSelectJob(j);
                  if (onNavigateTab) onNavigateTab('jobs');
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Row 4: Skills to Improve */}
      {topImprovements.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[28px] font-bold text-[var(--text)]">Skills to Improve</h2>
            {onNavigateTab && (
              <Button variant="secondary" size="sm" onClick={() => onNavigateTab('gaps')}>
                <span>All skill gaps</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {topImprovements.map((item, idx) => (
              <SkillGapCard key={idx} item={item} staggerIndex={idx} />
            ))}
          </div>
        </div>
      )}

      {/* Row 5: Resume Tips Checklist */}
      {resumeTips.length > 0 && (
        <Card level={1} icon={Lightbulb} title="Resume Tips" tag={`${resumeTips.length} Actions`} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resumeTips.map((tip, idx) => {
              const variant =
                tip.toLowerCase().includes('great') ? 'success' : idx === 0 ? 'warning' : 'error';
              const candidateName = parsedResume?.name || 'Candidate';
  const candidateInitials = candidateName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'C';

  return (
                <Alert key={idx} variant={variant}>
                  {tip}
                </Alert>
              );
            })}
          </div>
        </Card>
      )}

      {/* Document Preview if uploaded */}
      {fileUrl && (
        <Card level={1} icon={FileText} title="Uploaded Resume Preview" tag={filename || 'Resume Preview'}>
          <div className="rounded-neu-card bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset p-3 flex items-center justify-center min-h-[480px]">
            {fileType === 'pdf' ? (
              <iframe
                src={fileUrl}
                className="w-full h-[640px] rounded-neu-sm border-0 bg-white"
                title="Resume PDF Preview"
              />
            ) : ['png', 'jpg', 'jpeg', 'webp'].includes(fileType) ? (
              <img
                src={fileUrl}
                alt="Resume Preview"
                className="max-w-full max-h-[640px] object-contain rounded-neu-sm"
              />
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                Preview available for PDF and image files. Active file: {filename}
              </p>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
