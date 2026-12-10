import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { UploadCloud, FileCheck, Target, ArrowRight, Loader2, X } from 'lucide-react';
import { Button, Card, Chip, Alert, ProgressBar, Select } from './ui';

const QUICK_ROLES = [
  'Full Stack Developer',
  'Software Engineer',
  'Data Scientist',
  'AI / NLP Engineer',
  'DevOps Engineer',
];

const ANALYZE_STEPS = [
  'Extracting text',
  'Finding skills',
  'Scoring ATS',
  'Matching jobs',
];

export default function ResumeUploader({
  onUpload,
  isLoading,
  currentData,
  targetRole,
  setTargetRole,
  uploadError,
}) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isStagingFile, setIsStagingFile] = useState(false);
  const [inlineNotice, setInlineNotice] = useState(null);
  const [loadingStep, setLoadingStep] = useState(0);
  const fileInputRef = useRef(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!currentData) {
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [currentData]);

  useEffect(() => {
    if (!isLoading) {
      setLoadingStep(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingStep((prev) => (prev < ANALYZE_STEPS.length - 1 ? prev + 1 : prev));
    }, 650);
    return () => clearInterval(timer);
  }, [isLoading]);

  const roleGroups = {
    "Technology & IT": [
      "Full Stack Developer", "Frontend Developer", "Backend Developer", "Python Developer",
      "Software Engineer", "Java Backend Engineer", "Mobile App Developer", "QA Automation Engineer",
    ],
    "Data & AI": [
      "Data Scientist", "Machine Learning Engineer", "AI / NLP Engineer",
      "Computer Vision Engineer", "Data Analyst", "Data Engineer",
    ],
    "Cloud & Security": [
      "DevOps Engineer", "Cloud Architect", "Site Reliability Engineer", "Cybersecurity Analyst",
    ],
    "Design & Product": [
      "UI/UX Designer", "Product Manager",
    ],
    "Core Engineering": [
      "Structural Engineer", "Mechanical Design Engineer", "Embedded Systems Engineer",
    ],
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file) => {
    const name = file.name.toLowerCase();
    if (file.size > 4.5 * 1024 * 1024) {
      setInlineNotice('File exceeds 4.5 MB limit. Please compress your PDF or upload a smaller resume.');
      return;
    }
    if (
      name.endsWith('.pdf') ||
      name.endsWith('.docx') ||
      name.endsWith('.txt') ||
      name.endsWith('.png') ||
      name.endsWith('.jpg') ||
      name.endsWith('.jpeg')
    ) {
      setInlineNotice(null);
      setSelectedFile(file);
      setIsStagingFile(true);
      setTimeout(() => setIsStagingFile(false), 450);
    } else {
      setInlineNotice('Unsupported file format. Please upload a PDF, DOCX, TXT, PNG, or JPG resume.');
    }
  };

  const handleAnalyze = () => {
    if (!selectedFile) {
      setInlineNotice('Please select or drop a resume file first.');
      return;
    }
    const roleToUse = targetRole || 'Full Stack Developer';
    if (!targetRole) setTargetRole(roleToUse);
    onUpload(selectedFile, roleToUse);
  };

  if (isLoading) {
    const progressPct = Math.round(((loadingStep + 1) / ANALYZE_STEPS.length) * 100);
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Card
          layoutId={prefersReduced ? undefined : 'upload-progress-card'}
          level={2}
          radius="panel"
          padding="p-8"
          className="space-y-6"
        >
          <div className="flex flex-col items-center gap-4 text-center">
            {/* Animated Upload / Scanning Icon */}
            <div className="relative w-20 h-20 flex items-center justify-center">
              {!prefersReduced && (
                <motion.div
                  aria-hidden="true"
                  animate={{ scale: [1, 1.18, 1], opacity: [0.55, 0.15, 0.55] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-full bg-[var(--badge-success-bg)] border border-[var(--badge-success-border)]"
                />
              )}
              <div className="relative w-16 h-16 rounded-full bg-[var(--surface)] shadow-neu-1 border border-[var(--card-border)] flex items-center justify-center text-[var(--primary)]">
                <Loader2 className="w-8 h-8 animate-spin" strokeWidth={2.2} aria-hidden="true" />
              </div>
            </div>

            <div className="space-y-1">
              <h2 className="text-[26px] sm:text-[28px] font-bold text-[var(--text)]">
                Uploading &amp; Analyzing Resume
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                {selectedFile?.name ? `Processing ${selectedFile.name} — ` : ''}
                extracting text, finding skills, scoring ATS, and matching jobs.
              </p>
            </div>
          </div>

          <ProgressBar
            value={progressPct}
            max={100}
            label={`Step ${loadingStep + 1} of ${ANALYZE_STEPS.length}: ${ANALYZE_STEPS[loadingStep]}`}
            sublabel={`${progressPct}%`}
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {ANALYZE_STEPS.map((step, idx) => {
              const isDone = idx < loadingStep;
              const isActive = idx === loadingStep;
              return (
                <motion.div
                  key={step}
                  initial={prefersReduced ? { opacity: 0.7 } : { opacity: 0.6, y: 4 }}
                  animate={
                    isDone || isActive
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0.6, y: 0 }
                  }
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className={`px-3 py-2.5 rounded-neu-sm text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors duration-200 ${
                    isDone || isActive
                      ? 'bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] border border-[var(--badge-success-border)] shadow-neu-1'
                      : 'bg-[var(--track-inset-bg)] text-[var(--text-muted)] shadow-neu-inset'
                  }`}
                >
                  {(isDone || isActive) && (
                    <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <motion.path
                        d="M3.5 8.5L6.5 11.5L12.5 4.5"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.28, ease: 'easeOut' }}
                      />
                    </svg>
                  )}
                  <span>{step}</span>
                </motion.div>
              );
            })}
          </div>
        </Card>

        {/* Shimmer Skeleton Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} level={1} staggerIndex={i - 1} className="space-y-4">
              <div className="h-5 w-1/2 rounded-pill bg-[var(--border)]/60 neu-shimmer" />
              <div className="h-16 rounded-neu-sm bg-[var(--border)]/40 neu-shimmer" />
              <div className="h-4 w-3/4 rounded-pill bg-[var(--border)]/50 neu-shimmer" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Hero Title */}
      <div className="text-center space-y-2 py-2">
        <h1 className="text-[36px] sm:text-[48px] font-bold tracking-tight text-[var(--text)] leading-tight">
          AI Resume Analyzer
        </h1>
        <p className="text-base text-[var(--text-muted)] max-w-xl mx-auto">
          Upload your resume to get an explainable 100-point ATS score, semantic job matches, missing skill priorities, and curated learning links.
        </p>
      </div>

      {(uploadError || inlineNotice) && (
        <Alert variant="error" title="Document Validation Notice">
          {uploadError || inlineNotice}
        </Alert>
      )}

      {/* Centered Large Level 2 Upload Card */}
      <Card
        layoutId={prefersReduced ? undefined : 'upload-progress-card'}
        level={2}
        radius="panel"
        padding="p-6 sm:p-8"
        className="space-y-6"
      >
        {/* Dashed-inset Drop Zone */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`rounded-neu-card p-8 sm:p-10 text-center transition-all duration-200 border-2 border-dashed ${
            dragActive
              ? 'border-[var(--focus-ring)] bg-[var(--primary)]/15 shadow-neu-inset'
              : 'border-[var(--border)] bg-[var(--surface)] shadow-neu-inset'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            id="resume-file-input"
            accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-col items-center gap-4">
            <div className="relative w-20 h-20 flex items-center justify-center">
              <AnimatePresence mode="wait">
                {selectedFile ? (
                  <motion.div
                    key={selectedFile.name + (isStagingFile ? '-staging' : '-ready')}
                    initial={prefersReduced ? { opacity: 0 } : { scale: 0.72, opacity: 0 }}
                    animate={prefersReduced ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    className="relative w-16 h-16 rounded-full bg-[var(--badge-success-bg)] border border-[var(--badge-success-border)] shadow-neu-1 flex items-center justify-center text-[var(--badge-success-text)]"
                  >
                    {!prefersReduced && isStagingFile && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ scale: 0.9, opacity: 0.7 }}
                        animate={{ scale: 1.45, opacity: 0 }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                        className="absolute inset-0 rounded-full border-2 border-[var(--primary)]"
                      />
                    )}
                    <FileCheck className="w-8 h-8" strokeWidth={2.2} aria-hidden="true" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="file-empty"
                    animate={prefersReduced ? undefined : { y: [0, -4, 0] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-16 h-16 rounded-full bg-[var(--surface)] shadow-neu-1 border border-[var(--card-border)] flex items-center justify-center text-[var(--primary-strong)]"
                  >
                    <UploadCloud className="w-8 h-8" strokeWidth={2} aria-hidden="true" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="space-y-2 w-full max-w-sm">
              <p className="text-[20px] font-semibold text-[var(--text)] break-words">
                {selectedFile ? selectedFile.name : 'Drop your resume (PDF/DOCX) here'}
              </p>
              {selectedFile ? (
                <div className="space-y-2">
                  {isStagingFile ? (
                    <div className="w-full h-2 rounded-pill bg-[var(--track-inset-bg)] shadow-neu-inset overflow-hidden p-[2px]">
                      <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                        className="h-full rounded-pill bg-[var(--primary)]"
                      />
                    </div>
                  ) : (
                    <motion.div
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                      animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="flex items-center justify-center gap-2"
                    >
                      <span className="px-3 py-0.5 rounded-pill bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] border border-[var(--badge-success-border)] text-xs font-bold">
                        ✓ Ready ({(selectedFile.size / 1024).toFixed(0)} KB)
                      </span>
                    </motion.div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">
                  Supports PDF, DOCX, TXT, and scanned images (Max 4.5MB)
                </p>
              )}
            </div>

            {!selectedFile ? (
              <Button
                variant="primary"
                onClick={() => fileInputRef.current?.click()}
              >
                <span>Browse files</span>
              </Button>
            ) : (
              <motion.div
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="inline-flex items-center gap-3 px-5 py-2.5 rounded-pill bg-[var(--surface)] shadow-neu-1 border border-[var(--badge-success-border)]"
              >
                {/* Animated 3-dot pulse indicator */}
                <span className="inline-flex items-center gap-1" aria-hidden="true">
                  {[0, 1, 2].map((dot) => (
                    <motion.span
                      key={dot}
                      animate={
                        prefersReduced
                          ? undefined
                          : { y: [0, -3, 0], opacity: [0.5, 1, 0.5] }
                      }
                      transition={{
                        duration: 1.1,
                        repeat: Infinity,
                        delay: dot * 0.16,
                        ease: 'easeInOut',
                      }}
                      className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]"
                    />
                  ))}
                </span>
                <span className="text-xs font-bold text-[var(--badge-success-text)]">
                  Resume Ready for Analysis
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setIsStagingFile(false);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  aria-label="Remove selected file"
                  className="w-5 h-5 rounded-full bg-[var(--track-inset-bg)] hover:bg-[var(--badge-danger-bg)] text-[var(--text-muted)] hover:text-[var(--badge-danger-text)] flex items-center justify-center transition-colors"
                >
                  <X className="w-3 h-3" strokeWidth={2.4} aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </div>
        </div>

        {/* Target Role Calibration */}
        <div className="space-y-3">
          <label
            htmlFor="target-role-select"
            className="text-sm font-semibold text-[var(--text)] flex items-center gap-2"
          >
            <Target className="w-4 h-4 text-[var(--primary-strong)]" strokeWidth={2} aria-hidden="true" />
            <span>Target Role</span>
          </label>

          <Select
            id="target-role-select"
            value={targetRole || 'Full Stack Developer'}
            onChange={(e) => setTargetRole(e.target.value)}
          >
            {Object.entries(roleGroups).map(([group, roles]) => (
              <optgroup key={group} label={group}>
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {QUICK_ROLES.map((role) => (
              <Chip
                key={role}
                state={targetRole === role ? 'selected' : 'default'}
                onClick={() => setTargetRole(role)}
              >
                {role}
              </Chip>
            ))}
          </div>
        </div>

        {/* Primary Analyze CTA */}
        <div className="flex justify-end pt-2">
          <Button
            variant="primary"
            disabled={!selectedFile}
            onClick={handleAnalyze}
            className="w-full sm:w-auto"
          >
            <span>Analyze Resume</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
