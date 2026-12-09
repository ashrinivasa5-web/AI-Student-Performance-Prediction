import React, { useState } from 'react';
import {
  Compass,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  BookOpen,
  Target,
  ExternalLink,
} from 'lucide-react';
import { CareerRoleMatch, StudentSkill, SubjectMarks } from '../types';

interface CareerPredictionModuleProps {
  careers: CareerRoleMatch[];
  skills: StudentSkill[];
  subjects: SubjectMarks[];
  interests: string;
  onSaveInterests: (interests: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const CareerPredictionModule: React.FC<CareerPredictionModuleProps> = ({
  careers,
  skills,
  subjects,
  interests,
  onSaveInterests,
  onNavigateTab,
}) => {
  const [selectedCareerId, setSelectedCareerId] = useState<string>(careers[0]?.id || 'career_aiml');
  const [editInterests, setEditInterests] = useState(interests);
  const [interestSaved, setInterestSaved] = useState(false);

  const selectedCareer = careers.find(c => c.id === selectedCareerId) || careers[0];

  const handleUpdateInterests = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveInterests(editInterests);
    setInterestSaved(true);
    setTimeout(() => setInterestSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* 1. HEADER */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold text-white">AI-Based Career Recommendation & Skill Gap Engine</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Correlating VTU subject marks with technical competencies to recommend high-trajectory AI-era IT roles
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
          <Sparkles className="w-3.5 h-3.5 text-sky-400" />
          <span className="text-slate-400">Total Analyzed Roles:</span>
          <span className="font-mono font-bold text-white">{careers.length}</span>
        </div>
      </div>

      {/* 2. CAREER INTEREST EDIT BAR */}
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
        <form onSubmit={handleUpdateInterests} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="text-slate-300 font-medium whitespace-nowrap">Your Career Goal:</span>
            <input
              type="text"
              value={editInterests}
              onChange={e => setEditInterests(e.target.value)}
              placeholder="e.g. AI/ML, Cloud Infrastructure, Full Stack Web"
              className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 text-xs w-full sm:w-80 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2">
            {interestSaved && (
              <span className="text-emerald-400 text-[11px] font-semibold animate-in fade-in">
                Saved & Re-calculated!
              </span>
            )}
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-all"
            >
              Update Goal
            </button>
          </div>
        </form>
      </div>

      {/* 3. CAREER RECOMMENDATIONS GRID & DETAIL PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Ranked Career List (1 col) */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-white px-1">Ranked Career Matches</h2>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {careers.map((career, idx) => {
              const isSelected = career.id === selectedCareerId;
              return (
                <div
                  key={career.id}
                  onClick={() => setSelectedCareerId(career.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-indigo-600/15 border-indigo-500 shadow-md'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-white text-xs">{career.title}</span>
                    <span
                      className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                        career.matchScore >= 80
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : career.matchScore >= 60
                          ? 'bg-sky-500/20 text-sky-300'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {career.matchScore}%
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{career.category}</span>
                    <span
                      className={`text-[10px] font-semibold ${
                        career.readinessLevel === 'Industry Ready'
                          ? 'text-emerald-400'
                          : career.readinessLevel === 'Near Ready'
                          ? 'text-sky-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {career.readinessLevel}
                    </span>
                  </div>

                  {/* Micro Progress Bar */}
                  <div className="w-full h-1 rounded-full bg-slate-800 mt-2 overflow-hidden">
                    <div
                      className={`h-full ${
                        career.matchScore >= 80
                          ? 'bg-emerald-500'
                          : career.matchScore >= 60
                          ? 'bg-sky-500'
                          : 'bg-indigo-500'
                      }`}
                      style={{ width: `${career.matchScore}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Career Deep Dive & Skill Gap Analysis (2 cols) */}
        {selectedCareer && (
          <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-6">
            {/* Top Detail Card */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-white">{selectedCareer.title}</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/10 border border-indigo-500/30 text-indigo-300">
                    {selectedCareer.category}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{selectedCareer.description}</p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                <div className="text-right">
                  <span className="text-xs text-slate-400">Match Score:</span>
                  <div className="text-2xl font-black text-indigo-400 font-mono">
                    {selectedCareer.matchScore}%
                  </div>
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  Demand: {selectedCareer.marketDemand}
                </span>
              </div>
            </div>

            {/* AI Explanation of Recommendation */}
            <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Explainable Career AI: Why this role is recommended</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{selectedCareer.explanation}</p>
              <p className="text-[11px] text-slate-400 pt-1 border-t border-indigo-500/20">
                <strong>Academic Linkage:</strong> {selectedCareer.academicCorrelation}
              </p>
            </div>

            {/* Skill Gap Analysis */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Skill Gap & Readiness Analysis
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Matched Competencies */}
                <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Matched Competencies ({selectedCareer.matchedSkills.length})</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCareer.matchedSkills.map(sk => (
                      <span
                        key={sk}
                        className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-emerald-500/15 border border-emerald-500/30 text-emerald-300"
                      >
                        ✓ {sk}
                      </span>
                    ))}
                    {selectedCareer.matchedSkills.length === 0 && (
                      <span className="text-xs text-slate-500">None yet</span>
                    )}
                  </div>
                </div>

                {/* Missing Industry Skills */}
                <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-amber-400 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" />
                      <span>Missing Industry Skills ({selectedCareer.missingSkills.length})</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCareer.missingSkills.map(sk => (
                      <span
                        key={sk}
                        className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-amber-500/15 border border-amber-500/30 text-amber-300"
                      >
                        + {sk}
                      </span>
                    ))}
                    {selectedCareer.missingSkills.length === 0 && (
                      <span className="text-xs text-emerald-400">All key skills satisfied!</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-slate-400">
                Ready to apply or bridge missing competencies for {selectedCareer.title}?
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => onNavigateTab('placements')}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/20"
                >
                  <span>Apply in Placements</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigateTab('learning-path')}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-500/20"
                >
                  <span>View 30-Day Learning Plan</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
