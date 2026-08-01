import React, { useState } from 'react';
import { Sparkles, Copy, Check, ArrowRight, TrendingUp, AlertCircle } from 'lucide-react';

export default function AIFeedback({ aiFeedback }) {
  const [copiedIdx, setCopiedIdx] = useState(null);

  if (!aiFeedback || aiFeedback.length === 0) return null;

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="glow-card p-8 border-l-4 border-l-pink-500 bg-gradient-to-r from-[#101628] via-pink-950/20 to-transparent flex items-center justify-between shadow-2xl">
        <div>
          <div className="flex items-center space-x-2 text-pink-400 text-xs font-black uppercase tracking-widest mb-1.5">
            <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '8s' }} />
            <span>Neural Bullet Point Optimizer</span>
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Action Verb & Metric Transformations</h2>
          <p className="text-sm text-slate-300 mt-1 font-medium">
            Replace passive or generic bullet points with quantified, high-velocity accomplishments proven to pass corporate ATS algorithms.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {aiFeedback.map((item, idx) => (
          <div
            key={idx}
            className="glow-card p-7 bg-[#101628]/90 hover:border-violet-500/50 transition-all duration-300 space-y-5 shadow-xl group hover:shadow-violet-500/10"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <span className="font-extrabold text-base text-white">{item.category}</span>
              </div>
              <span className={`text-xs px-3 py-1 rounded-full font-extrabold uppercase tracking-wider border shadow-md ${
                item.impact === 'High'
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 shadow-emerald-500/10'
                  : 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-cyan-500/10'
              }`}>
                ⚡ {item.impact} ATS Boost
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Instead of */}
              <div className="md:col-span-5 bg-rose-950/25 border border-rose-500/30 rounded-2xl p-5 space-y-2 shadow-inner">
                <div className="flex items-center space-x-2 text-rose-400 text-xs font-extrabold uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4" />
                  <span>Current Phrasing (Weak Vector)</span>
                </div>
                <p className="text-sm text-slate-300 line-through decoration-rose-500/80 font-mono font-medium">
                  "{item.original}"
                </p>
              </div>

              {/* Arrow separator */}
              <div className="md:col-span-2 flex justify-center text-slate-600">
                <ArrowRight className="w-8 h-8 hidden md:block text-violet-400 animate-pulse group-hover:translate-x-1 transition-transform" />
              </div>

              {/* AI Suggestion */}
              <div className="md:col-span-5 bg-gradient-to-br from-emerald-950/40 to-[#080B14] border border-emerald-500/40 rounded-2xl p-5 space-y-3 relative group/card shadow-lg shadow-emerald-500/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-emerald-400 text-xs font-extrabold uppercase tracking-wider">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <button
                    onClick={() => handleCopy(item.suggestion, idx)}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-xs font-bold text-emerald-200 transition-all shadow-sm scale-100 active:scale-95"
                    title="Copy to clipboard"
                  >
                    {copiedIdx === idx ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                        <span className="text-emerald-300 font-extrabold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Enhancement</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-base text-white font-bold leading-relaxed">
                  "{item.suggestion}"
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
