import React from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from 'chart.js';
import { Award, CheckCircle, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function ATSDashboard({ atsResult }) {
  if (!atsResult) return null;

  const { ats_score, score_breakdown } = atsResult;

  const doughnutData = {
    labels: ['Achieved Score', 'Remaining to 100'],
    datasets: [
      {
        data: [ats_score, 100 - ats_score],
        backgroundColor: ['#8b5cf6', 'rgba(255, 255, 255, 0.05)'],
        borderColor: ['#c084fc', 'rgba(255, 255, 255, 0.1)'],
        borderWidth: 2,
        hoverOffset: 4,
      },
    ],
  };

  const doughnutOptions = {
    cutout: '80%',
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true }
    },
    maintainAspectRatio: false,
  };

  const barData = {
    labels: ['Skills Match (30)', 'Experience (20)', 'Projects (15)', 'Keywords (20)', 'Formatting (15)'],
    datasets: [
      {
        label: 'Score Achieved',
        data: [
          score_breakdown.skills_match,
          score_breakdown.experience,
          score_breakdown.projects,
          score_breakdown.keywords,
          score_breakdown.formatting
        ],
        backgroundColor: 'rgba(139, 92, 246, 0.85)',
        hoverBackgroundColor: '#06b6d4',
        borderRadius: 10,
      }
    ]
  };

  const barOptions = {
    scales: {
      y: {
        beginAtZero: true,
        max: 30,
        grid: { color: 'rgba(255, 255, 255, 0.06)' },
        ticks: { color: '#94a3b8', font: { weight: 'bold' } }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#e2e8f0', font: { size: 12, weight: 'bold' } }
      }
    },
    plugins: {
      legend: { display: false }
    },
    maintainAspectRatio: false,
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/15 shadow-lg shadow-emerald-500/10';
    if (score >= 60) return 'text-cyan-400 border-cyan-500/40 bg-cyan-500/15 shadow-lg shadow-cyan-500/10';
    return 'text-amber-400 border-amber-500/40 bg-amber-500/15 shadow-lg shadow-amber-500/10';
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Score Dial */}
        <div className="glow-card p-8 flex flex-col items-center justify-center relative bg-gradient-to-b from-[#101628] to-[#080B14]">
          <div className="w-52 h-52 relative flex items-center justify-center">
            <Doughnut data={doughnutData} options={doughnutOptions} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-5xl font-black text-white tracking-tighter drop-shadow-[0_0_15px_rgba(139,92,246,0.5)]">{ats_score}</span>
              <span className="text-[11px] text-violet-300 uppercase tracking-[0.2em] font-extrabold mt-1">ATS Index</span>
            </div>
          </div>
          <div className="mt-6 flex items-center space-x-2">
            <span className={`px-4 py-1.5 rounded-full text-xs font-extrabold border ${getScoreColor(ats_score)}`}>
              {ats_score >= 80 ? '🔥 Elite Compatibility' : ats_score >= 60 ? '⚡ Strong Match' : '⚠️ Needs Optimization'}
            </span>
          </div>
        </div>

        {/* Breakdown Chart */}
        <div className="glow-card p-8 md:col-span-2 flex flex-col justify-between bg-[#101628]/90">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                <span>Algorithmic ATS Scoring Breakdown</span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">Neural TF-IDF</span>
              </h3>
              <p className="text-xs text-slate-400 font-medium mt-1">Detailed evaluation marks benchmarked against corporate Applicant Tracking Systems.</p>
            </div>
            <div className="p-3 rounded-2xl bg-violet-500/10 border border-violet-500/30 text-violet-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </div>
          <div className="h-56 w-full">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>
      </div>

      {/* Category Details Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {[
          { label: 'Skills Match', max: 30, val: score_breakdown.skills_match, icon: Zap, desc: 'Keyword depth & technical stack verification' },
          { label: 'Experience', max: 20, val: score_breakdown.experience, icon: Award, desc: 'Work history density & quantifiable metrics' },
          { label: 'Projects', max: 15, val: score_breakdown.projects, icon: CheckCircle, desc: 'Practical capstone & portfolio validation' },
          { label: 'Keywords', max: 20, val: score_breakdown.keywords, icon: ShieldCheck, desc: 'Action verbs & industry-specific terminology' },
          { label: 'Formatting', max: 15, val: score_breakdown.formatting, icon: AlertTriangle, desc: 'Structural layout & layout parsing hygiene' },
        ].map((item, idx) => {
          const Icon = item.icon;
          const percentage = Math.round((item.val / item.max) * 100);
          return (
            <div key={idx} className="glow-card p-5 flex flex-col justify-between space-y-4 bg-gradient-to-br from-white/[0.04] to-transparent hover:border-violet-500/40 group">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-400 group-hover:text-violet-300 transition-colors uppercase tracking-wider">{item.label}</span>
                <div className="p-2 rounded-xl bg-white/[0.05] text-cyan-400 group-hover:bg-violet-500/20 group-hover:text-violet-300 transition-all">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="flex items-baseline space-x-1.5">
                  <span className="text-3xl font-black text-white tracking-tight">{item.val}</span>
                  <span className="text-xs font-bold text-slate-500">/ {item.max}</span>
                </div>
                <div className="w-full bg-white/10 h-2 rounded-full mt-3 overflow-hidden p-0.5">
                  <div
                    className="bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-400 h-full rounded-full transition-all duration-700 shadow-sm"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">{item.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
