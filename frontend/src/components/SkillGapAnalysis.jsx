import React from 'react';
import { CheckCircle2, XCircle, Calendar, ArrowRight, Layers, Lightbulb, Compass, Code2, Wrench, Sparkles, Terminal, BookOpen, Laptop, Cpu, ShieldCheck } from 'lucide-react';

export default function SkillGapAnalysis({ keywordSuggestions, skillGap }) {
  if (!keywordSuggestions || !skillGap) return null;

  const { job_role, required_skills, resume_contains, missing_skills } = keywordSuggestions;
  const { learning_roadmap, recommended_ides = [], project_ideas = [] } = skillGap;

  const getDifficultyBadge = (diff) => {
    switch (diff?.toLowerCase()) {
      case 'beginner':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-500/10';
      case 'intermediate':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-500/10';
      case 'advanced':
        return 'bg-violet-500/15 text-violet-300 border-violet-500/40 shadow-sm shadow-violet-500/10';
      default:
        return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40 shadow-sm shadow-cyan-500/10';
    }
  };

  const getToolIcon = (category) => {
    const cat = category?.toLowerCase() || '';
    if (cat.includes('ai') || cat.includes('mlops')) return <Sparkles className="w-5 h-5 text-violet-400 animate-pulse" />;
    if (cat.includes('db') || cat.includes('data') || cat.includes('warehouse')) return <Cpu className="w-5 h-5 text-emerald-400" />;
    if (cat.includes('security') || cat.includes('sec')) return <ShieldCheck className="w-5 h-5 text-rose-400" />;
    if (cat.includes('devops') || cat.includes('container') || cat.includes('iac') || cat.includes('k8s')) return <Terminal className="w-5 h-5 text-amber-400" />;
    return <Code2 className="w-5 h-5 text-cyan-400" />;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Summary */}
      <div className="glow-card p-8 border-l-4 border-l-violet-500 bg-gradient-to-r from-[#101628] via-[#101628]/80 to-transparent flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-2xl">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-black uppercase tracking-widest mb-2">
            <Compass className="w-4 h-4 animate-spin" style={{ animationDuration: '10s' }} />
            <span>Neural Keyword Audit & Roadmap</span>
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">{job_role} Compatibility</h2>
          <p className="text-sm text-slate-300 mt-1 font-medium">
            Cross-referenced your resume vector embeddings against enterprise recruiter benchmarks.
          </p>
        </div>
        <div className="flex items-center space-x-5 bg-[#080B14] px-6 py-4 rounded-2xl border border-white/15 shadow-2xl">
          <div className="text-center">
            <span className="text-2xl font-black text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.3)]">{resume_contains.length}</span>
            <span className="block text-[10px] text-slate-400 uppercase font-extrabold tracking-wider mt-0.5">Matched</span>
          </div>
          <div className="h-10 w-px bg-white/15" />
          <div className="text-center">
            <span className="text-2xl font-black text-rose-400 drop-shadow-[0_0_10px_rgba(251,113,133,0.3)]">{missing_skills.length}</span>
            <span className="block text-[10px] text-slate-400 uppercase font-extrabold tracking-wider mt-0.5">Missing</span>
          </div>
        </div>
      </div>

      {/* Keyword Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Matched Keywords */}
        <div className="glow-card p-6 border-emerald-500/30 bg-gradient-to-br from-emerald-950/20 to-[#101628]/80 space-y-4 shadow-xl hover:border-emerald-500/50">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2.5">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              <h3 className="font-extrabold text-white text-lg">Verified Competencies ({resume_contains.length})</h3>
            </div>
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold uppercase tracking-wider">ATS Verified</span>
          </div>
          {resume_contains.length === 0 ? (
            <p className="text-sm text-slate-500 italic py-6 text-center font-medium">No direct keyword vectors matched yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {resume_contains.map((skill, idx) => (
                <div
                  key={idx}
                  className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs font-bold shadow-md hover:scale-105 transition-transform"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{skill}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Missing Keywords */}
        <div className="glow-card p-6 border-rose-500/30 bg-gradient-to-br from-rose-950/20 to-[#101628]/80 space-y-4 shadow-xl hover:border-rose-500/50">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2.5">
              <XCircle className="w-6 h-6 text-rose-400" />
              <h3 className="font-extrabold text-white text-lg">Deficit Keywords ({missing_skills.length})</h3>
            </div>
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 font-extrabold uppercase tracking-wider">Action Required</span>
          </div>
          {missing_skills.length === 0 ? (
            <p className="text-sm text-emerald-400 italic py-6 text-center font-bold">🎉 Outstanding! Your profile satisfies all core keyword requirements.</p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {missing_skills.map((skill, idx) => (
                <div
                  key={idx}
                  className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs font-bold shadow-md hover:scale-105 transition-transform"
                >
                  <XCircle className="w-3.5 h-3.5 text-rose-400" />
                  <span>{skill}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recommended IDEs & Essential Tools Section */}
      {recommended_ides.length > 0 && (
        <div className="glow-card p-8 space-y-6 border-cyan-500/30 bg-gradient-to-br from-[#101628] via-[#101628]/90 to-cyan-950/30 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center space-x-2 text-cyan-400 text-xs font-black uppercase tracking-widest mb-1">
                <Wrench className="w-4 h-4" />
                <span>Engineering Suite Calibration</span>
              </div>
              <h3 className="text-2xl font-black text-white tracking-tight">Industry IDEs & Tool Stacks</h3>
            </div>
            <span className="text-xs text-cyan-300 font-extrabold bg-cyan-500/20 px-4 py-2 rounded-xl border border-cyan-500/40 uppercase tracking-wider shadow-lg">
              Tailored for {job_role}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {recommended_ides.map((ide, idx) => (
              <div
                key={idx}
                className="bg-[#080B14]/90 p-5 rounded-2xl border border-white/15 hover:border-cyan-400/60 transition-all duration-300 flex flex-col justify-between space-y-4 group hover:-translate-y-1.5 shadow-xl hover:shadow-cyan-500/10"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10 group-hover:border-cyan-500/40 transition-colors">
                      {getToolIcon(ide.category)}
                    </div>
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-white/[0.05] text-slate-300 border border-white/10 uppercase tracking-wider">
                      {ide.tool || ide.category}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-base text-white group-hover:text-cyan-300 transition-colors">{ide.name}</h4>
                  <span className="text-xs font-bold text-violet-400 block mb-2">{ide.category}</span>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium line-clamp-3">{ide.description}</p>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-bold">
                  <span>Production Ready</span>
                  <span className="text-cyan-400 group-hover:underline">Deploy →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5-Week Learning Roadmap */}
      <div className="glow-card p-8 space-y-6 shadow-2xl bg-[#101628]/90">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center space-x-2 text-violet-400 text-xs font-black uppercase tracking-widest mb-1">
              <Calendar className="w-4 h-4" />
              <span>Accelerated Mastery Timeline</span>
            </div>
            <h3 className="text-2xl font-black text-white tracking-tight">{learning_roadmap?.length || 5}-Week Mastery Roadmap Schedule</h3>
          </div>
          <span className="text-xs text-violet-300 font-extrabold bg-violet-500/20 px-4 py-2 rounded-xl border border-violet-500/40 uppercase tracking-wider shadow-lg">
            Bridge Gaps for {job_role}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-5 relative">
          {learning_roadmap?.map((step) => (
            <div
              key={step.week}
              className="bg-[#080B14]/90 p-5 rounded-2xl border border-white/15 hover:border-violet-500/60 transition-all duration-300 flex flex-col justify-between space-y-4 relative group hover:-translate-y-1.5 shadow-xl hover:shadow-violet-500/10"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-3 py-1 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-extrabold text-xs shadow-md shadow-violet-500/20">
                    Week {step.week}
                  </span>
                  <Lightbulb className="w-4 h-4 text-amber-400 group-hover:scale-125 transition-transform" />
                </div>
                <h4 className="font-extrabold text-base text-white mb-2 leading-snug">{step.topic}</h4>
                <p className="text-xs text-slate-300 leading-relaxed mb-3 font-medium">{step.description}</p>
                
                {step.practice_project && (
                  <div className="bg-white/[0.04] p-3 rounded-xl border border-white/10 text-xs text-slate-200 mt-2">
                    <span className="font-extrabold text-cyan-300 block mb-1">⚡ Capstone Milestone:</span>
                    <p className="text-slate-300 font-medium leading-relaxed">{step.practice_project}</p>
                  </div>
                )}

                {step.checklists && step.checklists.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/10 space-y-1.5">
                    <span className="text-[10px] uppercase font-black text-violet-400 tracking-wider block">Weekly Action Items:</span>
                    {step.checklists.map((chk, cIdx) => (
                      <div key={cIdx} className="flex items-start space-x-1.5 text-[11px] text-slate-300 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="leading-tight">{chk}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="pt-3 border-t border-white/10 flex items-center text-xs text-violet-400 font-extrabold group-hover:translate-x-1 transition-transform">
                <span>Initiate Sprint</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hands-On Practice Project Ideas */}
      {project_ideas.length > 0 && (
        <div className="glow-card p-8 space-y-6 border-violet-500/30 bg-gradient-to-br from-[#101628] via-violet-950/20 to-[#080B14] shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center space-x-2 text-violet-400 text-xs font-black uppercase tracking-widest mb-1">
                <Laptop className="w-4 h-4" />
                <span>Portfolio Sandbox Incubator</span>
              </div>
              <h3 className="text-2xl font-black text-white tracking-tight">High-Impact Practice Projects</h3>
            </div>
            <span className="text-xs text-violet-300 font-extrabold bg-violet-500/20 px-4 py-2 rounded-xl border border-violet-500/40 uppercase tracking-wider shadow-lg">
              Recruiter Standout Projects
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {project_ideas.map((proj, idx) => (
              <div
                key={idx}
                className="bg-[#080B14]/90 p-6 rounded-2xl border border-white/15 hover:border-violet-500/60 transition-all duration-300 flex flex-col justify-between space-y-4 group hover:-translate-y-1.5 shadow-xl hover:shadow-violet-500/15 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 rounded-full blur-3xl group-hover:bg-violet-500/20 transition-colors pointer-events-none" />
                
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`px-3 py-1 rounded-lg text-xs font-extrabold border ${getDifficultyBadge(proj.difficulty)}`}>
                      {proj.difficulty}
                    </span>
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 bg-white/[0.05] px-3 py-1 rounded-lg border border-white/10">
                      <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                      {proj.focus}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-lg text-white group-hover:text-violet-300 transition-colors mb-2">
                    {proj.title}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium">
                    {proj.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-extrabold text-violet-400">
                  <span className="flex items-center gap-1.5 text-cyan-300">
                    <Sparkles className="w-3.5 h-3.5 text-violet-400 animate-pulse" /> Portfolio Booster
                  </span>
                  <span className="group-hover:translate-x-1.5 transition-transform flex items-center">
                    Launch Project <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
