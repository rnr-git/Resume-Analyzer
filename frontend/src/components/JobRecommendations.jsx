import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Search,
  X,
  Briefcase,
  Target,
  Cpu,
  Building2,
  DollarSign,
  Compass,
  Award,
} from 'lucide-react';
import JobCard from './JobCard';
import { Card, Button, Input, Tabs, SkillChip, Alert } from './ui';
import { enrichJobDetails } from '../utils/jobDetails';

export default function JobRecommendations({ jobRecommendations = [], initialSelectedJob = null }) {
  const prefersReduced = useReducedMotion();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTier, setFilterTier] = useState('all');
  const [companyTierFilter, setCompanyTierFilter] = useState('all');
  const [modalTab, setModalTab] = useState('overview');
  const [showAllJobs, setShowAllJobs] = useState(false);
  const [selectedJob, setSelectedJob] = useState(() =>
    initialSelectedJob ? enrichJobDetails(initialSelectedJob) : null
  );

  useEffect(() => {
    if (initialSelectedJob) {
      setSelectedJob(enrichJobDetails(initialSelectedJob));
    }
  }, [initialSelectedJob]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedJob(null);
    };
    if (selectedJob) {
      document.body.style.overflow = 'hidden';
      setCompanyTierFilter('all');
      setModalTab('overview');
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedJob]);

  if (!jobRecommendations || jobRecommendations.length === 0) {
    return (
      <Alert variant="warning" title="No Relevant Job Matches Found">
        Try uploading a more detailed resume or adding your technical skills and project experience.
      </Alert>
    );
  }

  const filterTabs = [
    { id: 'all', label: `All (${jobRecommendations.length})` },
    { id: 'top', label: 'Strong (75%+)' },
    { id: 'mid', label: 'Good (50-74%)' },
    { id: 'low', label: 'Stretch (<50%)' },
  ];

  const filteredJobs = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return jobRecommendations.filter((job) => {
      const pct = job.match_percentage || 0;
      const matchesTier =
        filterTier === 'all' ||
        (filterTier === 'top' && pct >= 75) ||
        (filterTier === 'mid' && pct >= 50 && pct < 75) ||
        (filterTier === 'low' && pct < 50);

      const matchesSearch =
        !q ||
        job.job_title.toLowerCase().includes(q) ||
        (job.domain || '').toLowerCase().includes(q) ||
        (job.required_skills || []).some((s) => s.toLowerCase().includes(q));

      return matchesTier && matchesSearch;
    });
  }, [jobRecommendations, filterTier, searchTerm]);

  const visibleJobs = showAllJobs ? filteredJobs : filteredJobs.slice(0, 9);

  const handleOpenJob = (job) => {
    setSelectedJob(enrichJobDetails(job));
  };

  return (
    <div className="space-y-6">
      <Card level={1} icon={Briefcase} title="Job Matches" tag={`${jobRecommendations.length} Ranked`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Input
            icon={Search}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search job title, domain, or skill..."
            wrapperClassName="w-full md:max-w-sm"
          />
          <Tabs
            variant="underline"
            items={filterTabs}
            activeId={filterTier}
            onChange={setFilterTier}
          />
        </div>
      </Card>

      {filteredJobs.length === 0 ? (
        <Card level={1} className="text-center py-12 space-y-4">
          <p className="text-base font-semibold text-[var(--text)]">No job matches found for your filter.</p>
          <Button
            variant="secondary"
            onClick={() => {
              setSearchTerm('');
              setFilterTier('all');
            }}
          >
            Reset Filters
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map((job, idx) => (
            <JobCard key={idx} job={job} staggerIndex={idx} onViewDetails={handleOpenJob} />
          ))}
        </div>
      )}

      {/* Level 3 Centered Neumorphic Job Detail Modal with Spring Entrance */}
      <AnimatePresence>
        {selectedJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={() => setSelectedJob(null)}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center"
          >
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 18 }}
              animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
              transition={
                prefersReduced
                  ? { duration: 0.2 }
                  : { type: 'spring', stiffness: 360, damping: 28 }
              }
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-neu-panel bg-[var(--surface)] text-[var(--text)] border border-[var(--card-border)] shadow-neu-3 overflow-hidden"
            >
              {/* Sticky Modal Header */}
              <div className="px-6 py-5 border-b border-[var(--border)] flex items-start justify-between gap-4 shrink-0">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-pill bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] border border-[var(--badge-success-border)] text-xs font-bold">
                      {Math.round(selectedJob.match_percentage)}% Match
                    </span>
                    {selectedJob.experience_level && (
                      <span className="px-3 py-1 rounded-pill bg-[var(--track-inset-bg)] text-xs font-semibold text-[var(--text-muted)]">
                        Exp: {selectedJob.experience_level}
                      </span>
                    )}
                    {selectedJob.domain && (
                      <span className="px-3 py-1 rounded-pill bg-[var(--track-inset-bg)] text-xs font-semibold text-[var(--text-muted)] uppercase">
                        {selectedJob.domain}
                      </span>
                    )}
                  </div>
                  <h2 className="text-[24px] sm:text-[26px] font-bold text-[var(--text)] leading-tight truncate">
                    {selectedJob.job_title}
                  </h2>
                </div>

                <motion.button
                  type="button"
                  whileHover={prefersReduced ? undefined : { scale: 1.06 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.94, boxShadow: 'var(--shadow-inset)' }}
                  onClick={() => setSelectedJob(null)}
                  aria-label="Close job details"
                  className="w-10 h-10 rounded-full bg-[var(--surface)] shadow-neu-1 border border-[var(--card-border)] flex items-center justify-center text-[var(--text)] transition-colors shrink-0"
                >
                  <X className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                </motion.button>
              </div>

              {/* Modal Section Tabs */}
              <div className="px-6 pt-3 pb-2 border-b border-[var(--border)] shrink-0">
                <Tabs
                  variant="underline"
                  layoutId="modal-section-tabs"
                  activeId={modalTab}
                  onChange={setModalTab}
                  items={[
                    { id: 'overview', label: 'Scope & Salary', icon: Compass },
                    { id: 'companies', label: `Companies (${selectedJob.hiring_companies?.length || 0})`, icon: Building2 },
                    { id: 'skills', label: 'Skills & Prep', icon: Cpu },
                  ]}
                />
              </div>

              {/* Scrollable Modal Body */}
              <div className="p-6 overflow-y-auto flex-1 space-y-5">
                <AnimatePresence mode="wait">
                  {modalTab === 'overview' && (
                    <motion.div
                      key="modal-overview"
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="space-y-4"
                    >
                      <div className="p-4 rounded-neu-card bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-[var(--primary-strong)] uppercase tracking-wider">
                          <Compass className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                          <span>Scope of the Job</span>
                        </div>
                        <p className="text-sm text-[var(--text)] leading-relaxed">{selectedJob.scope}</p>
                      </div>

                      <div className="p-4 rounded-neu-card bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-[var(--primary-strong)] uppercase tracking-wider">
                          <DollarSign className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                          <span>Estimated Salary Range</span>
                        </div>
                        <p className="text-base font-bold text-[var(--text)]">{selectedJob.salary_range}</p>
                        <p className="text-xs text-[var(--text-muted)] leading-relaxed">{selectedJob.description}</p>
                      </div>

                      {selectedJob.certifications?.length > 0 && (
                        <div className="p-4 rounded-neu-card bg-[var(--surface)] shadow-neu-1 border border-[var(--card-border)] space-y-2.5">
                          <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                            <Award className="w-4 h-4 text-[var(--primary-strong)]" strokeWidth={2} aria-hidden="true" />
                            <span>Recommended Certifications</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {selectedJob.certifications.map((cert, cIdx) => (
                              <span
                                key={cIdx}
                                className="px-3 py-1 rounded-pill bg-[var(--track-inset-bg)] text-xs font-semibold text-[var(--text)]"
                              >
                                {cert}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {modalTab === 'companies' && (
                    <motion.div
                      key="modal-companies"
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                          Filter by Company Tier
                        </span>
                        <Tabs
                          variant="segmented"
                          layoutId="modal-company-tier-tabs"
                          activeId={companyTierFilter}
                          onChange={setCompanyTierFilter}
                          items={[
                            { id: 'all', label: 'All Tiers' },
                            { id: 'top', label: 'Top Tier' },
                            { id: 'average', label: 'Mid Tier' },
                            { id: 'low', label: 'Entry' },
                          ]}
                        />
                      </div>

                      <div className="space-y-3">
                        {(selectedJob.hiring_companies || [])
                          .filter((c) => companyTierFilter === 'all' || c.tier === companyTierFilter)
                          .map((comp, idx) => (
                            <motion.div
                              key={comp.name + idx}
                              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                              animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                              transition={{ duration: 0.22, delay: idx * 0.05, ease: 'easeOut' }}
                              className="p-4 rounded-neu-card bg-[var(--surface)] shadow-neu-1 border border-[var(--card-border)] space-y-3"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[var(--border)]">
                                <div>
                                  <h4 className="text-sm font-bold text-[var(--text)]">{comp.name}</h4>
                                  <span className="text-xs text-[var(--text-muted)]">{comp.industry}</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="px-3 py-1 rounded-pill bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] border border-[var(--badge-success-border)] text-xs font-bold">
                                    {comp.expected_pkg}
                                  </span>
                                  <span className="px-3 py-1 rounded-pill bg-[var(--track-inset-bg)] text-[var(--text-muted)] text-xs font-semibold">
                                    {comp.experience_required}
                                  </span>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div className="space-y-1.5">
                                  <div className="font-bold text-[var(--text-muted)] uppercase tracking-wider">
                                    Hiring Focus
                                  </div>
                                  <p className="text-[var(--text)] leading-relaxed">{comp.hiring_focus}</p>
                                </div>
                                <div className="space-y-1.5">
                                  <div className="font-bold text-[var(--text-muted)] uppercase tracking-wider">
                                    Interview Rounds
                                  </div>
                                  <ul className="space-y-1 text-[var(--text)]">
                                    {(comp.interview_rounds || []).map((rnd, rIdx) => (
                                      <li key={rIdx} className="leading-snug">• {rnd}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                      </div>
                    </motion.div>
                  )}

                  {modalTab === 'skills' && (
                    <motion.div
                      key="modal-skills"
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                    >
                      <div className="p-4 rounded-neu-card bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                          <Cpu className="w-4 h-4 text-[var(--primary-strong)]" strokeWidth={2} aria-hidden="true" />
                          <span>Matched Skills ({selectedJob.matched_skills?.length || 0})</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(selectedJob.matched_skills || []).map((sk, i) => (
                            <SkillChip key={i} skill={sk} status="matched" delay={i * 0.03} />
                          ))}
                        </div>
                      </div>

                      <div className="p-4 rounded-neu-card bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                          <Target className="w-4 h-4 text-[var(--danger)]" strokeWidth={2} aria-hidden="true" />
                          <span>Missing Skills ({selectedJob.missing_skills?.length || 0})</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(selectedJob.missing_skills || []).length > 0 ? (
                            selectedJob.missing_skills.map((sk, i) => (
                              <SkillChip
                                key={i}
                                skill={sk}
                                status="missing"
                                delay={((selectedJob.matched_skills?.length || 0) + i) * 0.03}
                              />
                            ))
                          ) : (
                            <span className="text-xs font-semibold text-[var(--primary-strong)]">
                              All listed skills matched!
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Sticky Modal Footer */}
              <div className="px-6 py-4 border-t border-[var(--border)] flex items-center justify-between gap-3 shrink-0">
                <span className="text-xs text-[var(--text-muted)] font-medium">
                  Press <kbd className="px-2 py-0.5 rounded bg-[var(--track-inset-bg)] font-mono text-[11px]">Esc</kbd> to close
                </span>
                <Button variant="primary" size="sm" onClick={() => setSelectedJob(null)}>
                  Close
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
