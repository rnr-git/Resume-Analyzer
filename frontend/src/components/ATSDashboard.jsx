import React from 'react';
import { Doughnut, Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';
import { Award, AlertTriangle, ShieldCheck, Zap, Activity, BrainCircuit, Target, TrendingUp, Layout } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, RadialLinearScale, PointElement, LineElement, Filler);

export default function ATSDashboard({ atsResult }) {
  if (!atsResult) return null;

  const { ats_score, score_breakdown } = atsResult;

  const doughnutData = {
    labels: ['Achieved', 'Deficit'],
    datasets: [
      {
        data: [ats_score, 100 - ats_score],
        backgroundColor: ['#8b5cf6', 'rgba(255, 255, 255, 0.03)'],
        borderColor: ['#c084fc', 'rgba(255, 255, 255, 0.05)'],
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };

  const doughnutOptions = {
    cutout: '82%',
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false }
    },
    maintainAspectRatio: false,
  };

  // Radar Chart for Candidate Shape
  const radarData = {
    labels: ['Skills', 'Experience', 'Projects', 'Keywords', 'Formatting'],
    datasets: [
      {
        label: 'Candidate Profile Vector',
        data: [
          (score_breakdown.skills_match / 30) * 100,
          (score_breakdown.experience / 20) * 100,
          (score_breakdown.projects / 15) * 100,
          (score_breakdown.keywords / 20) * 100,
          (score_breakdown.formatting / 15) * 100
        ],
        backgroundColor: 'rgba(139, 92, 246, 0.25)',
        borderColor: 'rgba(139, 92, 246, 0.9)',
        pointBackgroundColor: '#22d3ee', // cyan-400
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#22d3ee',
        borderWidth: 2,
        fill: true,
      }
    ]
  };

  const radarOptions = {
    scales: {
      r: {
        angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' },
        pointLabels: { color: '#cbd5e1', font: { size: 12, weight: 'bold', family: "'Inter', sans-serif" } },
        ticks: { display: false, max: 100, min: 0 }
      }
    },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    maintainAspectRatio: false,
  };

  const getScoreStatus = (score) => {
    if (score >= 80) return { text: 'Elite Match', color: 'text-emerald-400', border: 'border-emerald-500/40', bg: 'bg-emerald-500/10', icon: Target };
    if (score >= 60) return { text: 'Strong Potential', color: 'text-cyan-400', border: 'border-cyan-500/40', bg: 'bg-cyan-500/10', icon: TrendingUp };
    return { text: 'Needs Optimization', color: 'text-amber-400', border: 'border-amber-500/40', bg: 'bg-amber-500/10', icon: AlertTriangle };
  };

  const status = getScoreStatus(ats_score);
  const StatusIcon = status.icon;

  const categories = [
    { id: 'skills', label: 'Technical Skills Match', max: 30, val: score_breakdown.skills_match, icon: Zap, desc: 'Keyword depth & technical stack verification against job role', color: 'from-violet-600 to-fuchsia-500' },
    { id: 'exp', label: 'Experience & Impact', max: 20, val: score_breakdown.experience, icon: Award, desc: 'Work history density, seniority & quantifiable metrics', color: 'from-blue-600 to-cyan-400' },
    { id: 'proj', label: 'Projects & Portfolio', max: 15, val: score_breakdown.projects, icon: BrainCircuit, desc: 'Practical capstone, problem-solving & domain application', color: 'from-emerald-500 to-teal-400' },
    { id: 'key', label: 'Action Keywords', max: 20, val: score_breakdown.keywords, icon: ShieldCheck, desc: 'Industry-specific terminology & ATS action verbs', color: 'from-amber-500 to-orange-400' },
    { id: 'fmt', label: 'Document Formatting', max: 15, val: score_breakdown.formatting, icon: Layout, desc: 'Structural layout, section headers & parsing hygiene', color: 'from-pink-600 to-rose-400' },
  ];

  return (
    <div className="space-y-8 animate-slide-up">
      
      {/* Top Section: Radial Score + Radar Shape */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Score Dial */}
        <div className="glow-card p-8 lg:col-span-1 flex flex-col items-center justify-center relative bg-gradient-to-b from-[#101628]/95 to-[#080B14]/95 overflow-hidden group shadow-2xl">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity duration-700">
            <Activity className="w-24 h-24 text-violet-500" />
          </div>
          
          <h3 className="text-sm font-black text-slate-300 uppercase tracking-widest mb-8 z-10 text-center flex flex-col items-center gap-1.5">
            <span>Overall ATS Index</span>
            <span className="w-8 h-1 bg-violet-500/50 rounded-full"></span>
          </h3>
          
          <div className="w-56 h-56 relative flex items-center justify-center z-10 mb-8">
            <Doughnut data={doughnutData} options={doughnutOptions} />
            
            {/* Inner Ring Glow */}
            <div className="absolute inset-4 rounded-full border border-violet-500/20 shadow-[0_0_40px_rgba(139,92,246,0.15)] pointer-events-none" />
            
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-violet-300 drop-shadow-lg">
                {ats_score}
              </span>
              <span className="text-xs text-violet-400/80 font-extrabold tracking-widest mt-1 uppercase">Score</span>
            </div>
          </div>
          
          <div className={`flex items-center space-x-2.5 px-6 py-3 rounded-2xl border backdrop-blur-md z-10 shadow-xl ${status.border} ${status.bg}`}>
            <StatusIcon className={`w-5 h-5 ${status.color}`} />
            <span className={`text-sm font-black tracking-wide uppercase ${status.color}`}>{status.text}</span>
          </div>
        </div>

        {/* Radar Profile & Insights */}
        <div className="glow-card p-8 lg:col-span-2 flex flex-col md:flex-row items-center gap-10 bg-[#101628]/90 shadow-2xl animate-slide-up-delayed">
          <div className="flex-1 w-full flex flex-col justify-center">
            <div className="flex items-center space-x-4 mb-5">
              <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shadow-lg shadow-cyan-500/10">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white tracking-tight">Candidate Profile Vector</h3>
                <p className="text-sm text-slate-400 font-medium mt-1">Multi-dimensional analysis mapped against optimal role requirements.</p>
              </div>
            </div>
            
            <div className="space-y-5 mt-6">
              <div className="bg-white/[0.03] border border-white/10 p-5 rounded-2xl shadow-inner relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-violet-500 to-cyan-500"></div>
                <p className="text-sm text-slate-300 leading-relaxed font-medium pl-2">
                  {ats_score >= 80 ? 
                    "Your resume exhibits a highly optimized structure with strong keyword density and excellent formatting. You are highly likely to pass automated ATS filters." :
                   ats_score >= 60 ? 
                    "Your resume is well-structured but lacks some critical role-specific keywords or quantifiable achievements. Review the breakdown below to improve your score." :
                    "Your resume requires significant optimization. Focus on improving your skills match, adding measurable impact to your experience, and ensuring standard ATS formatting."
                  }
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                 <span className="text-[10px] px-3 py-1.5 rounded-xl bg-violet-500/10 text-violet-300 border border-violet-500/20 font-black uppercase tracking-widest shadow-sm">Neural Parsing</span>
                 <span className="text-[10px] px-3 py-1.5 rounded-xl bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-black uppercase tracking-widest shadow-sm">TF-IDF Scoring</span>
                 <span className="text-[10px] px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-black uppercase tracking-widest shadow-sm">Pattern Matching</span>
              </div>
            </div>
          </div>
          
          <div className="w-full md:w-72 h-72 flex-shrink-0 relative flex items-center justify-center p-4 bg-white/[0.02] rounded-full border border-white/5 shadow-inner">
            <Radar data={radarData} options={radarOptions} />
          </div>
        </div>
      </div>

      {/* Detailed Breakdown List */}
      <div className="glow-card p-8 bg-gradient-to-br from-[#080B14]/90 to-[#101628]/90 shadow-2xl border border-white/10 animate-slide-up-more-delayed">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
           <div>
             <h3 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
               <Layout className="w-7 h-7 text-violet-400" />
               <span>Granular Scoring Breakdown</span>
             </h3>
             <p className="text-sm text-slate-400 font-medium mt-2">Detailed evaluation of each critical ATS parameter.</p>
           </div>
           <div className="text-right">
              <span className="text-[10px] uppercase font-black tracking-widest text-violet-400 bg-violet-500/10 border border-violet-500/20 px-4 py-2 rounded-xl">Algorithm v3.0</span>
           </div>
        </div>

        <div className="space-y-5">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const percentage = Math.round((cat.val / cat.max) * 100);
            
            return (
              <div key={cat.id} className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-white/[0.02] to-transparent rounded-3xl border border-white/5 group-hover:border-white/20 transition-all duration-300 pointer-events-none group-hover:shadow-[0_0_20px_rgba(255,255,255,0.03)]" />
                
                <div className="relative p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  {/* Icon & Title */}
                  <div className="flex items-center gap-5 w-full sm:w-[40%] flex-shrink-0">
                    <div className={`p-4 rounded-2xl bg-gradient-to-br ${cat.color} shadow-lg shadow-black/40 text-white transform group-hover:scale-105 transition-transform duration-300`}>
                      <Icon className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="text-lg font-black text-white tracking-tight group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:${cat.color} transition-all">{cat.label}</h4>
                      <p className="text-xs text-slate-400 font-medium mt-1 leading-relaxed pr-4">{cat.desc}</p>
                    </div>
                  </div>

                  {/* Custom Progress Bar */}
                  <div className="flex-1 w-full sm:w-auto flex flex-col justify-center">
                    <div className="flex items-end justify-between mb-3">
                      <span className="text-[10px] font-black text-slate-500 tracking-[0.2em] uppercase">Fulfillment</span>
                      <div className="flex items-baseline space-x-1.5">
                        <span className="text-3xl font-black text-white">{cat.val}</span>
                        <span className="text-sm font-bold text-slate-500">/ {cat.max}</span>
                      </div>
                    </div>
                    
                    <div className="h-4 w-full bg-[#080B14] rounded-full overflow-hidden border border-white/10 shadow-inner p-1">
                      <div 
                        className={`h-full rounded-full bg-gradient-to-r ${cat.color} relative overflow-hidden`}
                        style={{ width: `${percentage}%`, transition: 'width 1.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
                      >
                        {/* Shimmer effect */}
                        <div className="absolute top-0 bottom-0 left-0 w-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer-swipe" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
