import React, { useState } from 'react';
import axios from 'axios';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import Navbar from './components/Navbar';
import ResumeUploader from './components/ResumeUploader';
import ATSDashboard from './components/ATSDashboard';
import SkillGapAnalysis from './components/SkillGapAnalysis';
import AIFeedback from './components/AIFeedback';
import JobRecommendations from './components/JobRecommendations';

const API_BASE = import.meta.env.VITE_API_URL || '';
const TAB_ORDER = ['dashboard', 'jobs', 'gaps', 'feedback'];

const tabPanelVariants = {
  enter: ({ dir, reduced }) =>
    reduced ? { opacity: 0 } : { opacity: 0, x: dir * 14, y: 4 },
  center: { opacity: 1, x: 0, y: 0 },
  exit: ({ dir, reduced }) =>
    reduced ? { opacity: 0 } : { opacity: 0, x: dir * -10 },
};

export default function App() {
  const prefersReduced = useReducedMotion();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [tabDirection, setTabDirection] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [analysisData, setAnalysisData] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);
  const [fileType, setFileType] = useState(null);
  const [filename, setFilename] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [selectedJobFromOverview, setSelectedJobFromOverview] = useState(null);

  const handleTabChange = (nextTab) => {
    if (nextTab === activeTab) return;
    const prevIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(nextTab);
    setTabDirection(nextIdx >= prevIdx ? 1 : -1);
    setActiveTab(nextTab);
    if (typeof window !== 'undefined' && window.scrollY > 80) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const loadSampleData = async () => {
    setIsLoading(true);
    setUploadError(null);
    try {
      const res = await axios.get(`${API_BASE}/api/sample`);
      setAnalysisData(res.data);
      setFilename(res.data?.filename || 'Alex_Smith_Resume.pdf');
      setTargetRole(res.data?.keyword_suggestions?.job_role || 'Full Stack Developer');
      handleTabChange('dashboard');
    } catch (err) {
      console.error('Could not load sample from backend:', err);
      setUploadError('Could not connect to backend at ' + API_BASE + '. Please ensure the server is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (file, role) => {
    setIsLoading(true);
    setUploadError(null);
    if (file) {
      setFileUrl(URL.createObjectURL(file));
      setFilename(file.name);
      setFileType(file.name.split('.').pop().toLowerCase());
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('target_role', role || targetRole || 'Full Stack Developer');

    try {
      const res = await axios.post(`${API_BASE}/api/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAnalysisData(res.data);
      handleTabChange('dashboard');
    } catch (err) {
      console.error('Error uploading file to API:', err);
      if (err.response?.data?.detail) {
        setUploadError(err.response.data.detail);
      } else {
        setUploadError('Could not connect to server or upload failed. Please verify backend is running.');
      }
      setAnalysisData(null);
      setFileUrl(null);
      setFileType(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    setAnalysisData(null);
    setFileUrl(null);
    setFileType(null);
    setFilename(null);
    setUploadError(null);
    setSelectedJobFromOverview(null);
    handleTabChange('dashboard');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col text-[var(--text)] transition-colors duration-400 relative overflow-x-hidden">
        {/* Lightweight Static Margin Accents (zero blur/infinite animation overhead) */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
          <div className="hidden xl:block absolute top-24 -left-32 w-64 h-64 rounded-full bg-[var(--surface)] opacity-35" />
          <div className="hidden xl:block absolute top-32 -right-28 w-44 h-44 rounded-full bg-[var(--badge-success-bg)] opacity-30" />
        </div>

        <Navbar
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          onRefresh={handleRefresh}
          hasData={Boolean(analysisData)}
          atsScore={analysisData?.ats_result?.ats_score}
          onLoadSample={loadSampleData}
          isLoading={isLoading}
        />

        <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
          {!analysisData || isLoading ? (
            <ResumeUploader
              onUpload={handleFileUpload}
              isLoading={isLoading}
              currentData={analysisData}
              targetRole={targetRole}
              setTargetRole={setTargetRole}
              uploadError={uploadError}
              onLoadSample={loadSampleData}
            />
          ) : (
            <AnimatePresence mode="wait" custom={{ dir: tabDirection, reduced: prefersReduced }}>
              <motion.div
                key={activeTab}
                custom={{ dir: tabDirection, reduced: prefersReduced }}
                variants={tabPanelVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeTab === 'dashboard' && (
                  <ATSDashboard
                    atsResult={analysisData.ats_result}
                    parsedResume={analysisData.parsed_resume}
                    skillGap={analysisData.skill_gap}
                    jobRecommendations={analysisData.job_recommendations}
                    fileUrl={fileUrl}
                    fileType={fileType}
                    filename={filename}
                    onNavigateTab={handleTabChange}
                    onSelectJob={(job) => setSelectedJobFromOverview(job)}
                  />
                )}
                {activeTab === 'jobs' && (
                  <JobRecommendations
                    jobRecommendations={analysisData.job_recommendations}
                    initialSelectedJob={selectedJobFromOverview}
                  />
                )}
                {activeTab === 'gaps' && (
                  <SkillGapAnalysis
                    keywordSuggestions={analysisData.keyword_suggestions}
                    skillGap={analysisData.skill_gap}
                  />
                )}
                {activeTab === 'feedback' && (
                  <AIFeedback
                    aiFeedback={analysisData.ai_feedback}
                    resumeTips={analysisData.skill_gap?.resume_tips || []}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
    </MotionConfig>
  );
}
