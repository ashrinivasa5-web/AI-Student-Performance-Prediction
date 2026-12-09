import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
  Award,
  AlertTriangle,
  RotateCcw,
  Check,
  BarChart2,
  Settings2,
} from 'lucide-react';
import { SubjectMarks } from '../types';
import { getDefaultSubjectsForSemester } from '../utils/vtuData';
import { processAllSubjectMarks } from '../utils/mlEngine';

interface IAMarksModuleProps {
  subjects: SubjectMarks[];
  onSaveSubjects: (updatedSubjects: SubjectMarks[]) => void;
  semester: number;
}

export const IAMarksModule: React.FC<IAMarksModuleProps> = ({
  subjects,
  onSaveSubjects,
  semester,
}) => {
  const [currentSubjects, setCurrentSubjects] = useState<SubjectMarks[]>(() =>
    processAllSubjectMarks(subjects)
  );
  const [globalMaxMarks, setGlobalMaxMarks] = useState<number>(30);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [saveToast, setSaveToast] = useState<boolean>(false);

  // New subject modal state
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newCredits, setNewCredits] = useState(3);
  const [newMaxMarks, setNewMaxMarks] = useState(30);

  // Sync with incoming subjects
  React.useEffect(() => {
    setCurrentSubjects(processAllSubjectMarks(subjects));
  }, [subjects]);

  // Handle single mark change
  const handleMarkChange = (
    index: number,
    field: 'ia1' | 'ia2' | 'ia3',
    value: string
  ) => {
    const updated = [...currentSubjects];
    const num = value === '' ? null : Math.max(0, Math.min(updated[index].maxIaMarks, Number(value)));
    updated[index] = { ...updated[index], [field]: num };
    const processed = processAllSubjectMarks(updated);
    setCurrentSubjects(processed);
  };

  // Save changes
  const handleSave = () => {
    const processed = processAllSubjectMarks(currentSubjects);
    setCurrentSubjects(processed);
    onSaveSubjects(processed);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2500);
  };

  // Quick load standard VTU CSE 5th Sem sample marks from problem statement
  const handleLoadSampleMarks = () => {
    const sampleMapping: Record<string, [number, number, number]> = {
      BCS501: [24, 21, 25], // Computer Networks (Avg: 23.33)
      BCS502: [18, 20, 22], // Theory of Computation (Avg: 20)
      BCS503: [27, 25, 28], // Artificial Intelligence (Avg: 26.67)
      BCS504: [22, 24, 23], // Software Engineering (Avg: 23)
      BRM505: [25, 26, 24], // Research Methodology (Avg: 25)
      BES506: [28, 27, 29], // Environmental Studies (Avg: 28)
    };

    const updated = currentSubjects.map(s => {
      const sample = sampleMapping[s.code] || [22, 23, 24];
      return {
        ...s,
        ia1: sample[0],
        ia2: sample[1],
        ia3: sample[2],
      };
    });

    const processed = processAllSubjectMarks(updated);
    setCurrentSubjects(processed);
    onSaveSubjects(processed);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2500);
  };

  // Reset all marks to empty
  const handleResetMarks = () => {
    const cleared = currentSubjects.map(s => ({
      ...s,
      ia1: null,
      ia2: null,
      ia3: null,
    }));
    setCurrentSubjects(cleared);
    onSaveSubjects(cleared);
  };

  // Add custom subject
  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newSubj: SubjectMarks = {
      id: `custom_${Date.now()}`,
      code: newCode.trim().toUpperCase() || 'ELECTIVE',
      name: newName.trim(),
      credits: Number(newCredits) || 3,
      maxIaMarks: Number(newMaxMarks) || globalMaxMarks,
      ia1: null,
      ia2: null,
      ia3: null,
      average: 0,
      percentage: 0,
      trend: 'insufficient_data',
    };

    const updated = [...currentSubjects, newSubj];
    setCurrentSubjects(updated);
    onSaveSubjects(updated);
    setShowAddModal(false);
    setNewCode('');
    setNewName('');
  };

  // Delete subject
  const handleDeleteSubject = (id: string) => {
    const updated = currentSubjects.filter(s => s.id !== id);
    setCurrentSubjects(updated);
    onSaveSubjects(updated);
  };

  // Change Max Marks for all subjects
  const handleApplyMaxMarks = (newMax: number) => {
    setGlobalMaxMarks(newMax);
    const updated = currentSubjects.map(s => ({
      ...s,
      maxIaMarks: newMax,
      ia1: s.ia1 !== null ? Math.min(s.ia1, newMax) : null,
      ia2: s.ia2 !== null ? Math.min(s.ia2, newMax) : null,
      ia3: s.ia3 !== null ? Math.min(s.ia3, newMax) : null,
    }));
    setCurrentSubjects(updated);
    onSaveSubjects(updated);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold text-white">Subject-Wise Internal Assessment (IA) Management</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            VTU CSE 2022 Scheme • Enter IA 1, IA 2, and IA 3 test marks to compute subject averages and trends
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Load Sample Data Button */}
          <button
            onClick={handleLoadSampleMarks}
            className="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
            title="Populate standard VTU 5th Sem marks from reference problem statement"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Load VTU Sample Marks</span>
          </button>

          {/* Add Subject Button */}
          <button
            onClick={() => setShowAddModal(true)}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Subject</span>
          </button>

          {/* Save Button */}
          <button
            onClick={handleSave}
            className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-500/20 transition-all"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save Marks</span>
          </button>
        </div>
      </div>

      {/* Save Success Toast */}
      {saveToast && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300 animate-in fade-in">
          <span>Marks successfully saved and analyzed by EduPredict ML Engine!</span>
          <Check className="w-4 h-4 text-emerald-400" />
        </div>
      )}

      {/* Max Marks & Configuration Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
        <div className="flex items-center gap-3">
          <Settings2 className="w-4 h-4 text-slate-400" />
          <span className="text-slate-300 font-medium">IA Maximum Marks:</span>
          <div className="flex items-center gap-1.5">
            {[20, 25, 30, 40, 50].map(val => (
              <button
                key={val}
                onClick={() => handleApplyMaxMarks(val)}
                className={`px-2.5 py-1 rounded-lg font-mono text-xs transition-all ${
                  globalMaxMarks === val
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-slate-500">(VTU default is 30 marks)</span>
        </div>

        <button
          onClick={handleResetMarks}
          className="text-xs text-slate-400 hover:text-rose-300 flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Clear All Marks</span>
        </button>
      </div>

      {/* Marks Entry Table */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-800/80 text-slate-300 border-b border-slate-700/80 uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-4 font-semibold">Subject & Code</th>
                <th className="py-3.5 px-3 font-semibold text-center">Credits</th>
                <th className="py-3.5 px-3 font-semibold text-center">
                  IA 1 <span className="text-slate-400">(/ {globalMaxMarks})</span>
                </th>
                <th className="py-3.5 px-3 font-semibold text-center">
                  IA 2 <span className="text-slate-400">(/ {globalMaxMarks})</span>
                </th>
                <th className="py-3.5 px-3 font-semibold text-center">
                  IA 3 <span className="text-slate-400">(/ {globalMaxMarks})</span>
                </th>
                <th className="py-3.5 px-3 font-semibold text-center">Average</th>
                <th className="py-3.5 px-3 font-semibold text-center">Percentage</th>
                <th className="py-3.5 px-3 font-semibold text-center">Trend</th>
                <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                <th className="py-3.5 px-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {currentSubjects.map((subj, idx) => {
                const hasMarks = [subj.ia1, subj.ia2, subj.ia3].some(m => m !== null);
                return (
                  <tr key={subj.id} className="hover:bg-slate-800/40 transition-colors">
                    {/* Subject info */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-100">{subj.name}</span>
                        <span className="font-mono text-[11px] text-indigo-400">{subj.code}</span>
                      </div>
                    </td>

                    {/* Credits */}
                    <td className="py-3.5 px-3 text-center font-mono text-slate-300">
                      {subj.credits}
                    </td>

                    {/* IA 1 Input */}
                    <td className="py-3.5 px-3 text-center">
                      <input
                        type="number"
                        min={0}
                        max={subj.maxIaMarks}
                        step={0.5}
                        value={subj.ia1 ?? ''}
                        onChange={e => handleMarkChange(idx, 'ia1', e.target.value)}
                        placeholder="--"
                        className="w-16 px-2 py-1.5 text-center font-mono font-semibold rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </td>

                    {/* IA 2 Input */}
                    <td className="py-3.5 px-3 text-center">
                      <input
                        type="number"
                        min={0}
                        max={subj.maxIaMarks}
                        step={0.5}
                        value={subj.ia2 ?? ''}
                        onChange={e => handleMarkChange(idx, 'ia2', e.target.value)}
                        placeholder="--"
                        className="w-16 px-2 py-1.5 text-center font-mono font-semibold rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </td>

                    {/* IA 3 Input */}
                    <td className="py-3.5 px-3 text-center">
                      <input
                        type="number"
                        min={0}
                        max={subj.maxIaMarks}
                        step={0.5}
                        value={subj.ia3 ?? ''}
                        onChange={e => handleMarkChange(idx, 'ia3', e.target.value)}
                        placeholder="--"
                        className="w-16 px-2 py-1.5 text-center font-mono font-semibold rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </td>

                    {/* Average */}
                    <td className="py-3.5 px-3 text-center font-mono font-bold text-slate-100">
                      {hasMarks ? `${subj.average}` : '--'}
                    </td>

                    {/* Percentage */}
                    <td className="py-3.5 px-3 text-center font-mono">
                      {hasMarks ? (
                        <span
                          className={`font-semibold ${
                            subj.percentage >= 80
                              ? 'text-emerald-400'
                              : subj.percentage >= 60
                              ? 'text-indigo-400'
                              : subj.percentage >= 50
                              ? 'text-amber-400'
                              : 'text-rose-400'
                          }`}
                        >
                          {subj.percentage}%
                        </span>
                      ) : (
                        '--'
                      )}
                    </td>

                    {/* Trend */}
                    <td className="py-3.5 px-3 text-center">
                      {subj.trend === 'improving' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 text-[11px] font-medium">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>Upward</span>
                        </span>
                      ) : subj.trend === 'declining' ? (
                        <span className="inline-flex items-center gap-1 text-rose-400 text-[11px] font-medium">
                          <TrendingDown className="w-3.5 h-3.5" />
                          <span>Downward</span>
                        </span>
                      ) : subj.trend === 'stable' ? (
                        <span className="inline-flex items-center gap-1 text-sky-400 text-[11px] font-medium">
                          <Minus className="w-3.5 h-3.5" />
                          <span>Stable</span>
                        </span>
                      ) : (
                        <span className="text-slate-500 text-[11px]">Pending</span>
                      )}
                    </td>

                    {/* Badges / Status */}
                    <td className="py-3.5 px-4 text-center">
                      {subj.isHighest ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold text-[10px]">
                          <Award className="w-3 h-3 text-emerald-400" />
                          <span>Highest</span>
                        </span>
                      ) : subj.isLowest ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-semibold text-[10px]">
                          <AlertTriangle className="w-3 h-3 text-rose-400" />
                          <span>Lowest</span>
                        </span>
                      ) : (
                        <span className="text-slate-500 text-[11px]">Normal</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-3 text-right">
                      <button
                        onClick={() => handleDeleteSubject(subj.id)}
                        className="text-slate-500 hover:text-rose-400 p-1 rounded-md transition-colors"
                        title="Delete this subject"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Comparison Visualizer */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-indigo-400" />
              <span>Assessment Cycle Comparison (IA 1 vs IA 2 vs IA 3)</span>
            </h2>
            <p className="text-xs text-slate-400">
              Visual breakdown of marks progression across each assessment test
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-sky-500" />
              <span className="text-slate-300">IA 1</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-indigo-500" />
              <span className="text-slate-300">IA 2</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-purple-500" />
              <span className="text-slate-300">IA 3</span>
            </div>
          </div>
        </div>

        {/* Triple Bar Chart */}
        <div className="space-y-4 pt-2">
          {currentSubjects.map(s => {
            const m1 = s.ia1 ?? 0;
            const m2 = s.ia2 ?? 0;
            const m3 = s.ia3 ?? 0;
            const maxM = s.maxIaMarks || 30;

            const w1 = (m1 / maxM) * 100;
            const w2 = (m2 / maxM) * 100;
            const w3 = (m3 / maxM) * 100;

            return (
              <div key={s.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">
                    {s.name} <span className="font-mono text-slate-500">({s.code})</span>
                  </span>
                  <span className="font-mono text-slate-400 text-[11px]">
                    IA1: {s.ia1 ?? '-'} | IA2: {s.ia2 ?? '-'} | IA3: {s.ia3 ?? '-'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {/* IA1 Bar */}
                  <div className="h-4 rounded bg-slate-800 overflow-hidden flex items-center">
                    <div
                      className="h-full bg-sky-500 transition-all duration-300 flex items-center justify-end px-1"
                      style={{ width: `${Math.max(2, w1)}%` }}
                    >
                      {s.ia1 !== null && <span className="text-[9px] font-bold text-white">{s.ia1}</span>}
                    </div>
                  </div>

                  {/* IA2 Bar */}
                  <div className="h-4 rounded bg-slate-800 overflow-hidden flex items-center">
                    <div
                      className="h-full bg-indigo-500 transition-all duration-300 flex items-center justify-end px-1"
                      style={{ width: `${Math.max(2, w2)}%` }}
                    >
                      {s.ia2 !== null && <span className="text-[9px] font-bold text-white">{s.ia2}</span>}
                    </div>
                  </div>

                  {/* IA3 Bar */}
                  <div className="h-4 rounded bg-slate-800 overflow-hidden flex items-center">
                    <div
                      className="h-full bg-purple-500 transition-all duration-300 flex items-center justify-end px-1"
                      style={{ width: `${Math.max(2, w3)}%` }}
                    >
                      {s.ia3 !== null && <span className="text-[9px] font-bold text-white">{s.ia3}</span>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Custom Subject Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Add New Subject</h3>
            <p className="text-xs text-slate-400">
              Configure an elective, lab, or custom curriculum subject for your semester.
            </p>

            <form onSubmit={handleAddSubject} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Subject Name *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="e.g. Deep Learning Lab"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Subject Code</label>
                  <input
                    type="text"
                    value={newCode}
                    onChange={e => setNewCode(e.target.value.toUpperCase())}
                    placeholder="BCSL507"
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Credits</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={newCredits}
                    onChange={e => setNewCredits(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Max Marks</label>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={newMaxMarks}
                    onChange={e => setNewMaxMarks(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-medium hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                >
                  Add Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
