import React, { useState } from 'react';
import {
  Sparkles,
  Calendar,
  CheckCircle2,
  BookOpen,
  Video,
  FileText,
  Code2,
  ArrowRight,
  ExternalLink,
  Award,
} from 'lucide-react';
import { LearningPathMilestone } from '../types';

interface PersonalizedLearningPathProps {
  milestones: LearningPathMilestone[];
  weakestSubject: string;
  targetCareer: string;
}

export const PersonalizedLearningPath: React.FC<PersonalizedLearningPathProps> = ({
  milestones,
  weakestSubject,
  targetCareer,
}) => {
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  const toggleTask = (taskId: string) => {
    setCompletedTasks(prev => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  const totalActionItems = milestones.reduce((sum, m) => sum + m.actionItems.length, 0);
  const doneActionItems = Object.values(completedTasks).filter(Boolean).length;
  const progressPercentage = totalActionItems > 0 ? Math.round((doneActionItems / totalActionItems) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* 1. HEADER */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold text-white">AI-Powered 30-Day Personalized Learning Roadmap</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Tailored study schedule addressing academic remediation for <strong className="text-rose-300">{weakestSubject}</strong> and career acceleration towards <strong className="text-sky-300">{targetCareer}</strong>
          </p>
        </div>

        {/* Progress Tracker Pill */}
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
          <div className="text-right text-xs">
            <span className="text-slate-400">Roadmap Progress:</span>
            <div className="font-mono font-bold text-indigo-300">
              {doneActionItems} / {totalActionItems} Completed ({progressPercentage}%)
            </div>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold font-mono text-xs text-indigo-400 border border-indigo-500/30">
            {progressPercentage}%
          </div>
        </div>
      </div>

      {/* 2. WEEK-BY-WEEK ACCELERATION CARDS */}
      <div className="space-y-6">
        {milestones.map((milestone, idx) => (
          <div
            key={milestone.week}
            className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4 relative overflow-hidden"
          >
            {/* Week Badge */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-xl bg-indigo-600 font-mono font-bold text-xs text-white shadow-sm shadow-indigo-500/20">
                  Week {milestone.week}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white">{milestone.theme}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>Subject Focus: <strong className="text-slate-200">{milestone.focusSubject}</strong></span>
                    <span>•</span>
                    <span>Skill Bridge: <strong className="text-indigo-300">{milestone.targetSkill}</strong></span>
                  </div>
                </div>
              </div>

              <span className="text-[11px] font-medium text-slate-400 bg-slate-800 px-2.5 py-1 rounded-lg">
                Days {(milestone.week - 1) * 7 + 1} - {milestone.week * 7}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Left Column: Key Topics & Daily Action Items */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider text-[10px]">
                    Key Syllabus Topics & Focus Areas
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {milestone.keyTopics.map((topic, tIdx) => (
                      <li key={tIdx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider text-[10px]">
                    Actionable Practice Tasks
                  </h4>
                  <div className="space-y-2">
                    {milestone.actionItems.map((action, aIdx) => {
                      const taskId = `w${milestone.week}_a${aIdx}`;
                      const isDone = !!completedTasks[taskId];
                      return (
                        <div
                          key={aIdx}
                          onClick={() => toggleTask(taskId)}
                          className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-start gap-2.5 transition-all ${
                            isDone
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                              : 'bg-slate-800/40 border-slate-700/60 text-slate-200 hover:border-slate-600'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() => {}}
                            className="mt-0.5 rounded text-emerald-500 focus:ring-0 bg-slate-800 border-slate-600 cursor-pointer"
                          />
                          <span className={isDone ? 'line-through text-slate-400' : ''}>
                            {action}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Curated Resources & Checkpoint */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider text-[10px]">
                    Curated Tutorials & Documentation
                  </h4>
                  <div className="space-y-2">
                    {milestone.recommendedResources.map((res, rIdx) => (
                      <div
                        key={rIdx}
                        className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          {res.type === 'Video' ? (
                            <Video className="w-4 h-4 text-rose-400 shrink-0" />
                          ) : res.type === 'Doc' ? (
                            <FileText className="w-4 h-4 text-sky-400 shrink-0" />
                          ) : res.type === 'Practice' ? (
                            <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
                          ) : (
                            <Code2 className="w-4 h-4 text-purple-400 shrink-0" />
                          )}
                          <span className="font-medium text-slate-200">{res.title}</span>
                        </div>
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                          {res.type}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 text-indigo-300 font-semibold text-[11px]">
                    <Award className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Week {milestone.week} Checkpoint Target:</span>
                  </div>
                  <p className="text-slate-300 text-[11px]">{milestone.checkpointQuiz}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
