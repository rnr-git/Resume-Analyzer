import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sparkles } from 'lucide-react';
import Navbar from './components/Navbar';
import ResumeUploader from './components/ResumeUploader';
import ATSDashboard from './components/ATSDashboard';
import SkillGapAnalysis from './components/SkillGapAnalysis';
import AIFeedback from './components/AIFeedback';
import JobRecommendations from './components/JobRecommendations';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoading, setIsLoading] = useState(false);
  const [targetRole, setTargetRole] = useState('');
  const [analysisData, setAnalysisData] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);
  const [fileType, setFileType] = useState(null);
  const [uploadError, setUploadError] = useState(null);

  useEffect(() => {
    // Ready for user resume upload
  }, []);

  const loadSampleData = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('https://resume-backend-api-mk2s.onrender.com/api/sample');
      setAnalysisData(res.data);
    } catch (err) {
      console.log('Backend offline, using offline sample data:', err);
      // Hardcoded fallback sample matching schema
      setAnalysisData({
        resume_id: 101,
        filename: 'Alex_Smith_Resume.pdf',
        parsed_resume: {
          name: 'Alex Smith',
          email: 'alex.smith@example.com',
          phone: '+1 (555) 382-9102',
          skills: ['Python', 'JavaScript', 'React', 'HTML', 'CSS', 'SQL', 'Git', 'Tailwind CSS'],
          experience: '2+ years developing scalable web applications using React and Python.',
          education: 'B.Tech in Computer Science',
          projects: ['E-Commerce Platform', 'AI Chatbot Integration', 'Task Management App']
        },
        ats_result: {
          ats_score: 85.0,
          score_breakdown: {
            skills_match: 28.0,
            experience: 18.0,
            projects: 13.0,
            keywords: 16.0,
            formatting: 10.0
          }
        },
        keyword_suggestions: {
          job_role: 'Full Stack Developer',
          required_skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Docker', 'AWS'],
          resume_contains: ['HTML', 'CSS', 'JavaScript', 'React'],
          missing_skills: ['Node.js', 'Express', 'MongoDB', 'Docker', 'AWS']
        },
        skill_gap: {
          current_skills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Redux', 'Git', 'Node.js', 'Express', 'MongoDB', 'Python', 'SQL', 'Docker', 'REST API'],
          target_job: 'Full Stack Developer',
          missing_skills: ['AWS', 'Kubernetes', 'CI/CD', 'Microservices', 'GraphQL'],
          learning_roadmap: [
            { week: 1, topic: 'Core Fundamentals & Environment Setup (AWS)', description: 'Focus your first week on mastering the syntax, architectural principles, and essential design patterns of AWS. Set up your local development suite and establish professional coding workflows required for Full Stack Developer.', practice_project: 'Build a standalone CLI utility or functional test suite focused entirely on leveraging AWS.', checklists: ['Study official AWS documentation & engineering best practices', 'Configure local IDE, linter, and debugging tools for AWS', 'Write automated unit tests and deploy a foundational module with AWS'] },
            { week: 2, topic: 'Practical Implementation & API Integration (Kubernetes)', description: 'Dive deep into core integrations, modular data flows, and practical implementation using Kubernetes. Connect backend logic or data structures to create reliable, scalable features.', practice_project: 'Develop an authenticated API, microservice module, or data pipeline integrated with Kubernetes.', checklists: ['Design modular schemas and data communication flows for Kubernetes', 'Implement secure error handling and input validation with Kubernetes', 'Build and test interactive endpoints or functional features using Kubernetes'] },
            { week: 3, topic: 'Advanced Systems & Performance Tuning (CI/CD)', description: 'Advance your skillset by exploring asynchronous workflows, enterprise caching, and performance optimization techniques for CI/CD. Eliminate bottlenecks and enforce strict code quality.', practice_project: 'Implement a high-performance feature with rate limiting and logging utilizing CI/CD.', checklists: ['Conduct profiling and latency optimization across CI/CD workflows', 'Implement enterprise security hardening and compliance controls', 'Review codebase architecture against industry standards for Full Stack Developer'] },
            { week: 4, topic: 'Infrastructure, Automated CI/CD & DevOps (Microservices)', description: 'Prepare your engineering stack for production deployment. Master containerization, automated testing frameworks, and continuous delivery pipelines utilizing Microservices.', practice_project: 'Containerize your application suite and configure an automated GitHub Actions deployment pipeline.', checklists: ['Write comprehensive integration and end-to-end testing suites', 'Build optimized container images and deployment manifests for Microservices', 'Set up automated CI/CD workflows with automated rollback capabilities'] },
            { week: 5, topic: 'Production Capstone Deployment (Full Stack Developer)', description: 'Synthesize your mastery of AWS, Kubernetes, CI/CD, Microservices, GraphQL into a comprehensive, production-grade portfolio project designed to showcase industry readiness for Full Stack Developer recruiters.', practice_project: 'Architect, build, and deploy an end-to-end portfolio capstone project tailored for Full Stack Developer integrating AWS, Kubernetes, CI/CD, Microservices, GraphQL.', checklists: ['Design end-to-end production architecture incorporating AWS, Kubernetes, CI/CD, Microservices, GraphQL', 'Execute full system load testing, security audits, and QA sign-off', 'Deploy live production instance and publish technical documentation'] }
          ],
          recommended_ides: [
            { name: 'VS Code', category: 'Code Editor', description: 'Industry-standard lightweight IDE with rich extension ecosystem.', tool: 'IDE' },
            { name: 'Cursor AI', category: 'AI Code Editor', description: 'Next-generation AI-first code editor built for rapid multi-file refactoring.', tool: 'AI IDE' },
            { name: 'Postman', category: 'API Client', description: 'Essential suite for testing, mocking, and documenting REST and GraphQL APIs.', tool: 'API Tool' },
            { name: 'Docker Desktop', category: 'Containerization', description: 'Manage containerized environments and microservices locally.', tool: 'DevOps' }
          ],
          project_ideas: [
            { title: 'Full-Stack E-Commerce Microservice', difficulty: 'Intermediate', focus: 'Backend & Cloud', description: 'Build an authenticated REST API with rate limiting, database caching, and automated containerized deployment.' },
            { title: 'AI-Powered RAG Document Assistant', difficulty: 'Advanced', focus: 'AI & NLP', description: 'Create a vector search chatbot leveraging LLMs and embeddings to answer complex queries over PDF archives.' },
            { title: 'Real-Time CI/CD Monitoring Dashboard', difficulty: 'Intermediate', focus: 'DevOps & SRE', description: 'Set up Prometheus and Grafana dashboards hooked into GitHub Actions to track deployment velocity and system uptime.' },
            { title: 'Responsive High-Performance Web Portfolio', difficulty: 'Beginner', focus: "Frontend & UX", description: 'Develop a blazing-fast, accessible web app with dark mode, glassmorphism UI, and optimized asset loading.' }
          ]
        },
        ai_feedback: [
          { category: 'Impact & Quantification', original: 'Worked on website.', suggestion: 'Developed a responsive e-commerce website using React and Node.js, improving page load speed by 30%.', impact: 'High' },
          { category: 'Performance Optimization', original: 'Responsible for database queries.', suggestion: 'Optimized complex SQL database queries, reducing average latency by 45% across core microservices.', impact: 'High' },
          { category: 'AI/ML Engineering', original: 'Helped team with ML models.', suggestion: 'Designed and deployed predictive Machine Learning models using Python and scikit-learn, achieving 92% classification accuracy.', impact: 'Medium' },
          { category: 'Code Quality & DevOps', original: 'Fixed bugs in code.', suggestion: 'Resolved over 50 critical production bugs and established automated CI/CD testing pipelines to ensure 99.9% uptime.', impact: 'Medium' }
        ],
        job_recommendations: [
          { job_title: 'Frontend Developer', match_percentage: 100.0, required_skills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Redux', 'Git'], matched_skills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Redux', 'Git'] },
          { job_title: 'Full Stack Developer', match_percentage: 90.0, required_skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Docker', 'AWS', 'TypeScript'], matched_skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Docker', 'TypeScript'] },
          { job_title: 'Backend Developer', match_percentage: 60.0, required_skills: ['Node.js', 'Python', 'Java', 'Go', 'SQL', 'PostgreSQL', 'MongoDB', 'Docker', 'REST API', 'Microservices'], matched_skills: ['Node.js', 'Python', 'SQL', 'MongoDB', 'Docker', 'REST API'] },
          { job_title: 'Python Developer', match_percentage: 55.6, required_skills: ['Python', 'Django', 'Flask', 'FastAPI', 'SQL', 'PostgreSQL', 'REST API', 'Git', 'Docker'], matched_skills: ['Python', 'SQL', 'REST API', 'Git', 'Docker'] },
          { job_title: 'Software Engineer', match_percentage: 55.6, required_skills: ['Java', 'Spring Boot', 'SQL', 'Git', 'Docker', 'Python', 'REST API', 'CI/CD', 'Kubernetes'], matched_skills: ['SQL', 'Git', 'Docker', 'Python', 'REST API'] },
          { job_title: 'UI/UX Designer', match_percentage: 25.0, required_skills: ['Figma', 'Adobe XD', 'Wireframing', 'Prototyping', 'User Research', 'Design Systems', 'HTML', 'CSS'], matched_skills: ['HTML', 'CSS'] }
        ],
        created_at: '2026-06-27 13:50'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (file, role) => {
    setIsLoading(true);
    setUploadError(null);
    if (file) {
      setFileUrl(URL.createObjectURL(file));
      const ext = file.name.split('.').pop().toLowerCase();
      setFileType(ext);
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('target_role', role || targetRole);

    try {
      const res = await axios.post('https://resume-backend-api-mk2s.onrender.com/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setAnalysisData(res.data);
      setActiveTab('dashboard');
    } catch (err) {
      console.error('Error uploading file to API:', err);
      if (err.response && err.response.data && err.response.data.detail) {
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
    setUploadError(null);
    setActiveTab('dashboard');
    setTargetRole('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#080B14] text-slate-100 selection:bg-violet-500 selection:text-white relative">
      {/* Animated Background Cyber Orbs */}
      <div className="fixed top-20 left-10 w-96 h-96 bg-violet-600/15 rounded-full blur-[128px] pointer-events-none animate-pulse-slow" />
      <div className="fixed bottom-10 right-10 w-96 h-96 bg-cyan-500/15 rounded-full blur-[128px] pointer-events-none animate-pulse-slow" style={{ animationDelay: '2s' }} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pink-500/10 rounded-full blur-[160px] pointer-events-none animate-pulse-slow" style={{ animationDelay: '4s' }} />

      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} onRefresh={handleRefresh} />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative z-10">
        {/* Universal Uploader Section */}
        {(!analysisData || activeTab === 'dashboard') && (
          <ResumeUploader
            onUpload={handleFileUpload}
            isLoading={isLoading}
            currentData={analysisData}
            targetRole={targetRole}
            setTargetRole={setTargetRole}
            fileUrl={fileUrl}
            fileType={fileType}
            onRefresh={handleRefresh}
            uploadError={uploadError}
          />
        )}

        {/* Dynamic Tab Views */}
        {analysisData && !isLoading && (
          <div className="transition-all duration-500">
            {activeTab === 'dashboard' && <ATSDashboard atsResult={analysisData.ats_result} />}
            {activeTab === 'gaps' && (
              <SkillGapAnalysis
                keywordSuggestions={analysisData.keyword_suggestions}
                skillGap={analysisData.skill_gap}
              />
            )}
            {activeTab === 'feedback' && <AIFeedback aiFeedback={analysisData.ai_feedback} />}
            {activeTab === 'jobs' && <JobRecommendations jobRecommendations={analysisData.job_recommendations} />}
          </div>
        )}

        {!analysisData && !isLoading && (
          <div className="glow-card p-16 text-center border-dashed border-white/15 bg-gradient-to-b from-white/[0.04] to-transparent rounded-3xl space-y-6 animate-fade-in relative group">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-cyan-500 p-0.5 shadow-2xl shadow-violet-500/30 group-hover:scale-110 transition-all duration-500 animate-float">
              <div className="w-full h-full bg-[#080B14] rounded-[22px] flex items-center justify-center text-cyan-400">
                <Sparkles className="w-10 h-10 text-violet-400 animate-pulse" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-3xl font-black tracking-tight text-white">Awaiting Resume Intelligence</h3>
              <p className="text-base text-slate-400 max-w-lg mx-auto leading-relaxed font-medium">
                Upload your PDF or DOCX resume above to initialize neural ATS keyword scoring, AI bullet enhancements, engineering skill roadmaps, and instant career calibrations.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs font-bold text-slate-400">
              <span className="px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10">✨ AI Keyword Calibration</span>
              <span className="px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10">🚀 Engineering Roadmaps</span>
              <span className="px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10">🎯 Instant ATS Audit</span>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-white/10 bg-[#080B14]/80 backdrop-blur-md py-8 text-center text-xs text-slate-500 relative z-10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-medium">
          <p className="text-slate-400">© 2026 AI Resume Analyzer & Job Matcher. Built with cutting-edge Neural AI & React.</p>
          <div className="flex items-center space-x-4">
            <span className="px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-400 font-bold">Neural Engine v3.0</span>
            <span>•</span>
            <span className="text-cyan-400 font-semibold">TF-IDF Vector Matching</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
