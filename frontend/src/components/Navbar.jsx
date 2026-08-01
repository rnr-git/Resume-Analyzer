import React from 'react';
import { Sparkles, Award, Layers, Briefcase } from 'lucide-react';
import logo from '../assets/logo.png';

export default function Navbar({ activeTab, setActiveTab, onRefresh }) {
  const navItems = [
    { id: 'dashboard', label: 'ATS Score', icon: Award },
    { id: 'gaps', label: 'Skill Gaps & Roadmap', icon: Layers },
    { id: 'feedback', label: 'AI Feedback', icon: Sparkles },
    { id: 'jobs', label: 'Job Matcher', icon: Briefcase },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080B14]/80 backdrop-blur-2xl transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center space-x-3.5 cursor-pointer group" onClick={() => setActiveTab('dashboard')}>
          <div className="w-12 h-12 rounded-2xl overflow-hidden bg-white p-0.5 flex items-center justify-center shadow-lg shadow-violet-500/30 border border-violet-500/40 group-hover:scale-105 group-hover:rotate-1 transition-all duration-300">
            <img src={logo} alt="Website Logo" className="w-full h-full object-contain rounded-xl" />
          </div>
          <div>
            <span className="text-2xl font-black tracking-tight bg-gradient-to-r from-white via-violet-200 to-cyan-400 bg-clip-text text-transparent group-hover:to-pink-400 transition-all duration-500">
              ResumeAI
            </span>
            <span className="block text-[10px] text-violet-400 font-extrabold tracking-[0.2em] uppercase">Next-Gen Career AI</span>
          </div>
        </div>

        <nav className="hidden md:flex items-center space-x-1.5 bg-white/[0.03] p-1.5 rounded-2xl border border-white/10 shadow-inner">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 text-white shadow-lg shadow-violet-500/25 scale-[1.02]'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Icon className={`w-4 h-4 transition-transform duration-300 ${isActive ? 'text-white scale-110 animate-pulse' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

      </div>
      
      {/* Mobile nav bar */}
      <div className="md:hidden flex overflow-x-auto px-4 py-3 space-x-2 bg-[#080B14] border-t border-white/10">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 ${
                isActive ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-md' : 'text-slate-400 bg-white/[0.04]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
