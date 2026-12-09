import React, { useState } from 'react';
import { Layers, Calendar, CheckSquare, Square } from 'lucide-react';
import SkillGapCard from './SkillGapCard';
import { Card, SkillChip, ProgressBar } from './ui';

export default function SkillGapAnalysis({ keywordSuggestions, skillGap }) {
  const [completedItems, setCompletedItems] = useState({});

  if (!keywordSuggestions || !skillGap) return null;

  const { job_role, resume_contains = [], missing_skills = [] } = keywordSuggestions;
  const { learning_roadmap = [], skills_to_improve = [] } = skillGap;

  const toggleChecklist = (week, idx) => {
    const key = `${week}-${idx}`;
    setCompletedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const totalTasks = learning_roadmap.reduce((s, w) => s + (w.checklists?.length || 0), 0);
  const doneTasks = Object.values(completedItems).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Matched vs Missing Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card level={1} staggerIndex={0} icon={Layers} title={`Matched Skills (${resume_contains.length})`} tag={job_role}>
          <div className="flex flex-wrap gap-2">
            {resume_contains.length > 0 ? (
              resume_contains.map((skill, idx) => (
                <SkillChip key={idx} skill={skill} status="matched" delay={idx * 0.03} />
              ))
            ) : (
              <p className="text-sm text-[var(--text-muted)]">No direct role skills matched yet.</p>
            )}
          </div>
        </Card>

        <Card level={1} staggerIndex={1} icon={Layers} title={`Missing Skills (${missing_skills.length})`} tag="Gap">
          <div className="flex flex-wrap gap-2">
            {missing_skills.length > 0 ? (
              missing_skills.map((skill, idx) => (
                <SkillChip
                  key={idx}
                  skill={skill}
                  status="missing"
                  delay={(resume_contains.length + idx) * 0.03}
                />
              ))
            ) : (
              <p className="text-sm font-semibold text-[var(--primary-strong)]">
                All required skills for {job_role} are present!
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Skills to Improve + Learning Resources */}
      {skills_to_improve.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-[28px] font-bold text-[var(--text)]">
            Skills to Improve &amp; Learning Platforms
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {skills_to_improve.map((item, idx) => (
              <SkillGapCard key={idx} item={item} staggerIndex={idx} />
            ))}
          </div>
        </div>
      )}

      {/* 5-Week Learning Roadmap */}
      {learning_roadmap.length > 0 && (
        <Card level={1} staggerIndex={2} icon={Calendar} title="Learning Roadmap" tag={`${doneTasks}/${totalTasks} Done`} className="space-y-5">
          {totalTasks > 0 && (
            <ProgressBar
              value={doneTasks}
              max={totalTasks}
              label="Roadmap Completion"
              sublabel={`${Math.round((doneTasks / totalTasks) * 100)}%`}
            />
          )}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {learning_roadmap.map((step) => (
              <div
                key={step.week}
                className="p-4 rounded-neu-card bg-[var(--track-inset-bg)] border border-[var(--card-border)] shadow-neu-inset space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <span className="inline-block px-3 py-1 rounded-pill bg-[var(--primary)] text-[var(--primary-text)] text-xs font-bold shadow-neu-1">
                    Week {step.week}
                  </span>
                  <h4 className="text-sm font-bold text-[var(--text)]">{step.topic}</h4>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">{step.description}</p>
                </div>

                {step.checklists && step.checklists.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                    {step.checklists.map((chk, cIdx) => {
                      const done = Boolean(completedItems[`${step.week}-${cIdx}`]);
                      return (
                        <button
                          key={cIdx}
                          type="button"
                          onClick={() => toggleChecklist(step.week, cIdx)}
                          className="w-full text-left flex items-start gap-2 text-xs font-medium"
                        >
                          {done ? (
                            <CheckSquare className="w-4 h-4 text-[var(--primary-strong)] shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
                          ) : (
                            <Square className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
                          )}
                          <span className={done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text)]'}>
                            {chk}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
