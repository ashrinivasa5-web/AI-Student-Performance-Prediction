import React from 'react';
import {
  GraduationCap,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Award,
  BookOpen,
  Brain,
  Code2,
  Compass,
  ArrowRight,
  Flame,
  CheckCircle,
  Clock,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { StudentProfile, SubjectMarks, StudentSkill, PredictionResult, CareerRoleMatch } from '../types';
import { SYSTEM_BADGES } from '../utils/vtuData';

interface DashboardOverviewProps {
  student: StudentProfile;
  subjects: SubjectMarks[];
  skills: StudentSkill[];
  prediction: PredictionResult;
  topCareer: CareerRoleMatch | undefined;
  onNavigateTab: (tab: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  student,
  subjects,
  skills,
  prediction,
  topCareer,
  onNavigateTab,
}) => {
  const enteredCount = subjects.filter(s => [s.ia1, s.ia2, s.ia3].some(m => m !== null)).length;
  const hasMarks = enteredCount > 0;

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // fallback if canvas-confetti is not loaded
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. HERO STUDENT BANNER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900/90 via-slate-900 to-slate-900 border border-indigo-500/20 p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md"
                style={{ backgroundColor: student.avatarColor || '#4f46e5' }}
              >
                {student.name.charAt(0)}
              </span>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  Welcome back, {student.name}
                </h1>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="font-mono text-indigo-300 font-semibold">{student.usn}</span>
                  <span>•</span>
                  <span>{student.branch}</span>
                  <span>•</span>
                  <span>{student.scheme}</span>
                  <span>•</span>
                  <span className="text-slate-300 font-medium">Semester {student.semester}</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-400 max-w-xl">
              EduPredict AI monitors your continuous internal assessments, predicts university exam potential, and matches your evolving technical skills to top AI-era IT roles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigateTab('ia-marks')}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{hasMarks ? 'Manage IA Marks' : 'Enter IA 1 Marks'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onNavigateTab('assistant')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 transition-all"
            >
              <Brain className="w-3.5 h-3.5 text-sky-400" />
              <span>Ask AI Advisor</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. EARLY ACADEMIC RISK ALERT (if applicable) */}
      {hasMarks && (prediction.riskLevel === 'High' || prediction.riskLevel === 'Critical') && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-300 text-xs">
          <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0 text-rose-400" />
          <div className="space-y-1">
            <p className="font-semibold text-rose-200">
              Early Academic Risk Alert: {prediction.riskLevel} Risk Detected
            </p>
            <p className="text-slate-300">
              Your average in <strong>{prediction.weakestSubject}</strong> is currently trailing. EduPredict AI recommends initiating targeted revision before the upcoming IA.
            </p>
            <button
              onClick={() => onNavigateTab('learning-path')}
              className="mt-1 text-[11px] font-semibold text-rose-400 hover:underline inline-flex items-center gap-1"
            >
              <span>View 30-Day Remedial Learning Path</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* 3. KEY METRICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Predicted SGPA */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Predicted SGPA & Score</span>
            <Sparkles className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">
              {hasMarks ? `${prediction.predictedSgpa}` : '--'}
            </span>
            <span className="text-xs text-slate-400">/ 10.0</span>
            {hasMarks && (
              <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300">
                {prediction.predictedPercentage}%
              </span>
            )}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-slate-400">Category:</span>
            <span
              className={`font-semibold ${
                prediction.performanceCategory === 'Outstanding'
                  ? 'text-emerald-400'
                  : prediction.performanceCategory === 'Good'
                  ? 'text-sky-400'
                  : prediction.performanceCategory === 'Average'
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {hasMarks ? prediction.performanceCategory : 'Awaiting IA Entry'}
            </span>
          </div>
        </div>

        {/* Card 2: Highest Scoring Subject */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Strongest Academic Anchor</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-sm font-bold text-white truncate" title={prediction.bestSubject}>
            {hasMarks ? prediction.bestSubject.split('(')[0] : 'No IA Data'}
          </p>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="text-slate-400">Assessment Trajectory:</span>
            <span className="font-semibold text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{hasMarks ? prediction.trendTrajectory : 'Pending'}</span>
            </span>
          </div>
        </div>

        {/* Card 3: Top Career Match */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>AI Era Career Match</span>
            <Compass className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <p className="text-base font-bold text-white truncate">
              {topCareer ? topCareer.title : 'AI/ML Engineer'}
            </p>
            {topCareer && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-sky-500/20 text-sky-300">
                {topCareer.matchScore}%
              </span>
            )}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-slate-400">Readiness:</span>
            <span className="font-semibold text-sky-300">
              {topCareer ? topCareer.readinessLevel : 'Assessing'}
            </span>
          </div>
        </div>

        {/* Card 4: Motivation Streak & Badges */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Scholar Motivation</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-lg font-bold text-amber-300">
              <Flame className="w-5 h-5 fill-amber-400/20" />
              <span>{student.streakDays || 1} Days</span>
            </div>
            <span className="text-slate-500">|</span>
            <span className="text-xs font-medium text-purple-300">
              {student.earnedBadges?.length || 1} Badges
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-slate-400">XP Points:</span>
            <span className="font-semibold text-purple-400">{student.xpPoints || 120} XP</span>
          </div>
        </div>
      </div>

      {/* 4. PERFORMANCE OVERVIEW & SUBJECT PROGRESS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subject Performance Bars (2 Cols) */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Subject-Wise Assessment Progress</h2>
              <p className="text-xs text-slate-400">VTU 2022 Scheme • Semester {student.semester}</p>
            </div>
            <button
              onClick={() => onNavigateTab('ia-marks')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
            >
              <span>Detailed IA View</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {subjects.map(subj => {
              const hasSubjMarks = [subj.ia1, subj.ia2, subj.ia3].some(m => m !== null);
              const perc = hasSubjMarks ? subj.percentage : 0;
              return (
                <div key={subj.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400 text-[11px]">{subj.code}</span>
                      <span className="font-medium text-slate-200">{subj.name}</span>
                      {subj.isHighest && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400 font-semibold">
                          Top
                        </span>
                      )}
                      {subj.isLowest && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-400 font-semibold">
                          Needs Focus
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">
                        {hasSubjMarks ? `${subj.average} / ${subj.maxIaMarks}` : 'No marks yet'}
                      </span>
                      {hasSubjMarks && (
                        <span className="text-slate-400 text-[11px]">({perc}%)</span>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        perc >= 80
                          ? 'bg-emerald-500'
                          : perc >= 65
                          ? 'bg-indigo-500'
                          : perc >= 50
                          ? 'bg-amber-500'
                          : perc > 0
                          ? 'bg-rose-500'
                          : 'bg-slate-700'
                      }`}
                      style={{ width: `${Math.max(4, perc)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Motivational Badges Shelf (1 Col) */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Achievement Badges</span>
              </h2>
              <button
                onClick={triggerConfetti}
                className="text-[10px] text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/20 transition-all"
                title="Celebrate your milestones!"
              >
                Celebrate!
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {SYSTEM_BADGES.slice(0, 4).map(badge => {
                const isEarned = (student.earnedBadges || []).includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      isEarned
                        ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                        : 'bg-slate-800/40 border-slate-800 text-slate-500 opacity-60'
                    }`}
                  >
                    <div className="w-8 h-8 mx-auto mb-1.5 rounded-lg bg-slate-800 flex items-center justify-center">
                      <Sparkles
                        className={`w-4 h-4 ${isEarned ? 'text-amber-400' : 'text-slate-600'}`}
                      />
                    </div>
                    <p className="text-[11px] font-semibold truncate text-slate-200">
                      {badge.title}
                    </p>
                    <p className="text-[9px] text-slate-400 mt-0.5 line-clamp-1">
                      {isEarned ? 'Unlocked' : 'In Progress'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs">
            <div className="flex items-center justify-between text-slate-300 mb-1">
              <span>Next Milestone:</span>
              <span className="font-semibold text-indigo-300">Level 2 Scholar</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Complete the live technical assessment quiz to unlock 50 additional XP and the Skill Ace badge!
            </p>
            <button
              onClick={() => onNavigateTab('skills')}
              className="mt-2 w-full py-1.5 rounded-lg bg-indigo-600/80 hover:bg-indigo-600 text-white text-[11px] font-medium transition-all"
            >
              Take Skill Assessment
            </button>
          </div>
        </div>
      </div>

      {/* 5. QUICK ACCESS FEATURE CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => onNavigateTab('prediction')}
          className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950/40 border border-slate-800 hover:border-indigo-500/40 cursor-pointer transition-all shadow-md group"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-3 group-hover:scale-110 transition-transform">
            <Brain className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors">
            Explainable AI (XAI)
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Inspect SHAP feature importance factors explaining why your grade and risk were predicted.
          </p>
        </div>

        <div
          onClick={() => onNavigateTab('careers')}
          className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-sky-950/40 border border-slate-800 hover:border-sky-500/40 cursor-pointer transition-all shadow-md group"
        >
          <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mb-3 group-hover:scale-110 transition-transform">
            <Compass className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-semibold text-white group-hover:text-sky-300 transition-colors">
            AI Era Career Matches
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Discover roles like AI/ML Engineer, Data Scientist, and GenAI Developer matching your profile.
          </p>
        </div>

        <div
          onClick={() => onNavigateTab('learning-path')}
          className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-purple-950/40 border border-slate-800 hover:border-purple-500/40 cursor-pointer transition-all shadow-md group"
        >
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-3 group-hover:scale-110 transition-transform">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-semibold text-white group-hover:text-purple-300 transition-colors">
            30-Day Personalized Path
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Structured week-by-week study plan with curated tutorials, past papers, and skill checkpoints.
          </p>
        </div>
      </div>
    </div>
  );
};
