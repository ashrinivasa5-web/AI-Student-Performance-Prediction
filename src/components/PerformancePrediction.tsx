import React from 'react';
import {
  Brain,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Award,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Info,
  HelpCircle,
} from 'lucide-react';
import { PredictionResult, SubjectMarks } from '../types';

interface PerformancePredictionProps {
  prediction: PredictionResult;
  subjects: SubjectMarks[];
  onNavigateTab: (tab: string) => void;
}

export const PerformancePrediction: React.FC<PerformancePredictionProps> = ({
  prediction,
  subjects,
  onNavigateTab,
}) => {
  const enteredCount = subjects.filter(s => [s.ia1, s.ia2, s.ia3].some(m => m !== null)).length;
  const hasMarks = enteredCount > 0;

  return (
    <div className="space-y-6">
      {/* 1. HEADER CARD */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-indigo-400" />
              <h1 className="text-lg font-bold text-white">AI Student Academic Performance Prediction</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Ensemble Machine Learning model analyzing internal assessment velocity, credit weights, and course variance
            </p>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-400">Model Confidence:</span>
            <span className="font-mono font-bold text-slate-200">
              {hasMarks ? `${prediction.confidenceScore}%` : '0%'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. PREDICTION HERO DASHBOARD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Predicted Score Card */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-900 border border-indigo-500/30 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-indigo-300 mb-3">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Predicted Overall Outcome</span>
              <Sparkles className="w-4 h-4 text-indigo-400" />
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                {hasMarks ? `${prediction.predictedPercentage}%` : '--'}
              </span>
              <div className="flex flex-col">
                <span className="text-xs text-slate-400">Expected SGPA:</span>
                <span className="text-lg font-bold text-sky-400 font-mono">
                  {hasMarks ? `${prediction.predictedSgpa} / 10.0` : '--'}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">Academic Standing:</span>
              <span
                className={`font-bold px-2.5 py-0.5 rounded-full text-xs ${
                  prediction.performanceCategory === 'Outstanding'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : prediction.performanceCategory === 'Good'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                    : prediction.performanceCategory === 'Average'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}
              >
                {hasMarks ? prediction.performanceCategory : 'Enter Marks to Predict'}
              </span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
            <span>Forecasted VTU Grade:</span>
            <span className="font-bold text-white font-mono text-sm">
              {prediction.predictedPercentage >= 90
                ? 'Grade O (Outstanding)'
                : prediction.predictedPercentage >= 80
                ? 'Grade A+ (Excellent)'
                : prediction.predictedPercentage >= 70
                ? 'Grade A (Very Good)'
                : prediction.predictedPercentage >= 60
                ? 'Grade B+ (Good)'
                : prediction.predictedPercentage >= 50
                ? 'Grade B (Above Average)'
                : 'Grade C / Needs Remediation'}
            </span>
          </div>
        </div>

        {/* Risk of Poor Performance Gauge Card */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Academic Risk Detection</span>
              <AlertTriangle className={`w-4 h-4 ${prediction.riskProbability > 40 ? 'text-rose-400' : 'text-emerald-400'}`} />
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-white">
                {hasMarks ? `${prediction.riskProbability}%` : '--'}
              </span>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded ${
                  prediction.riskLevel === 'Low'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : prediction.riskLevel === 'Moderate'
                    ? 'bg-amber-500/20 text-amber-400'
                    : 'bg-rose-500/20 text-rose-400'
                }`}
              >
                {hasMarks ? `${prediction.riskLevel} Risk` : 'Pending'}
              </span>
            </div>

            {/* Risk Gauge Bar */}
            <div className="w-full h-3 rounded-full bg-slate-800 mt-4 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  prediction.riskProbability > 60
                    ? 'bg-rose-500'
                    : prediction.riskProbability > 30
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.max(4, prediction.riskProbability)}%` }}
              />
            </div>

            <p className="text-[11px] text-slate-400 mt-3">
              {prediction.riskProbability < 25
                ? 'Optimal assessment safety margin. Low vulnerability for semester examinations.'
                : prediction.riskProbability < 50
                ? 'Moderate variance across courses. Consistent preparation recommended.'
                : 'High risk of semester backlog or low SGPA without immediate subject remediation.'}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Weakest Link:</span>
            <span className="font-semibold text-rose-300 truncate max-w-[150px]">
              {prediction.weakestSubject}
            </span>
          </div>
        </div>

        {/* Improvement Probability & Trajectory Card */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Improvement Velocity</span>
              <TrendingUp className="w-4 h-4 text-sky-400" />
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-white">
                {hasMarks ? `${prediction.improvementProbability}%` : '--'}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300">
                {hasMarks ? prediction.trendTrajectory : 'Pending'}
              </span>
            </div>

            {/* Improvement Bar */}
            <div className="w-full h-3 rounded-full bg-slate-800 mt-4 overflow-hidden">
              <div
                className="h-full bg-sky-500 transition-all duration-500"
                style={{ width: `${Math.max(4, prediction.improvementProbability)}%` }}
              />
            </div>

            <p className="text-[11px] text-slate-400 mt-3">
              Probability that student can increase their overall internal assessment score by at least +5% in subsequent cycles.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Anchor Course:</span>
            <span className="font-semibold text-emerald-300 truncate max-w-[150px]">
              {prediction.bestSubject}
            </span>
          </div>
        </div>
      </div>

      {/* 3. EXPLAINABLE AI (XAI) PANEL */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Explainable AI (XAI) Feature Importance Waterfall</span>
            </h2>
            <p className="text-xs text-slate-400">
              SHAP-inspired mathematical decomposition revealing how specific subjects and performance trends shaped the final prediction
            </p>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-indigo-500/10 border border-indigo-500/30 text-indigo-300">
            Additive Feature Attribution
          </span>
        </div>

        {/* XAI Waterfall Bars */}
        <div className="space-y-4 pt-2">
          {prediction.xaiImpactFactors.map((factor, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      factor.type === 'positive' ? 'bg-emerald-400' : 'bg-rose-400'
                    }`}
                  />
                  <span className="font-semibold text-white">{factor.feature}</span>
                </div>
                <span
                  className={`font-mono font-bold ${
                    factor.type === 'positive' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {factor.impact > 0 ? `+${factor.impact}%` : `${factor.impact}%`} Impact
                </span>
              </div>

              {/* Impact Bar */}
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    factor.type === 'positive' ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(10, Math.abs(factor.impact) * 8))}%` }}
                />
              </div>

              <p className="text-[11px] text-slate-400">{factor.description}</p>
            </div>
          ))}

          {prediction.xaiImpactFactors.length === 0 && (
            <div className="p-6 text-center text-slate-400 text-xs">
              Enter internal assessment marks in the Subject IA module to view mathematical XAI feature breakdowns.
            </div>
          )}
        </div>
      </div>

      {/* 4. ACTIONABLE REMEDIATION RECOMMENDATIONS */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950/40 border border-indigo-500/20 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-400" />
            <span>Bridge Academic Deficits Before Semester Exams</span>
          </h3>
          <p className="text-xs text-slate-400 max-w-xl">
            Based on your lowest scoring subject ({prediction.weakestSubject}), EduPredict AI has generated a customized 30-day revision and practice schedule.
          </p>
        </div>

        <button
          onClick={() => onNavigateTab('learning-path')}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-md shadow-indigo-500/25 transition-all whitespace-nowrap"
        >
          <span>Open 30-Day Plan</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
