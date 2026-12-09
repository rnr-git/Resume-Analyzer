import React from 'react';
import { LayoutGrid, Briefcase, Layers, Lightbulb, RefreshCw, Play } from 'lucide-react';
import logo from '../assets/logo.png';
import { Button, Tabs } from './ui';

export default function Navbar({
  activeTab,
  setActiveTab,
  onRefresh,
  hasData,
  atsScore,
  onLoadSample,
  isLoading,
}) {
  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutGrid, badge: hasData && atsScore != null ? Math.round(atsScore) : null },
    { id: 'jobs', label: 'Job Matches', icon: Briefcase },
    { id: 'gaps', label: 'Skill Gaps', icon: Layers },
    { id: 'feedback', label: 'Tips', icon: Lightbulb },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg)] border-b border-[var(--border)] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Logo */}
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-3 text-left rounded-pill pr-2 focus-visible:shadow-neu-focus"
        >
          <div className="w-11 h-11 rounded-neu-sm bg-[var(--surface)] shadow-neu-1 p-1 flex items-center justify-center overflow-hidden">
            <img
              src={logo}
              alt="ResumeAI Logo"
              width={44}
              height={44}
              loading="eager"
              decoding="async"
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-[var(--text)] block leading-none">
              ResumeAI
            </span>
            <span className="text-[11px] font-medium text-[var(--text-muted)] tracking-wide">
              Resume Analyzer &amp; Matcher
            </span>
          </div>
        </button>

        {/* Desktop Segmented Tabs */}
        {hasData && (
          <div className="hidden lg:flex items-center">
            <Tabs
              variant="segmented"
              layoutId="desktop-nav-pill"
              items={navItems}
              activeId={activeTab}
              onChange={setActiveTab}
            />
          </div>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {!hasData ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={onLoadSample}
              disabled={isLoading}
            >
              <Play className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              <span className="hidden sm:inline">Sample Demo</span>
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={onRefresh}
              aria-label="Reset and upload another resume"
            >
              <RefreshCw className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              <span className="hidden sm:inline">New Resume</span>
            </Button>
          )}
        </div>
      </div>

      {/* Mobile Horizontally Scrollable Pill Bar */}
      {hasData && (
        <div className="lg:hidden px-4 py-2.5 border-t border-[var(--border)] overflow-x-auto">
          <Tabs
            variant="segmented"
            layoutId="mobile-nav-pill"
            items={navItems}
            activeId={activeTab}
            onChange={setActiveTab}
          />
        </div>
      )}
    </header>
  );
}
