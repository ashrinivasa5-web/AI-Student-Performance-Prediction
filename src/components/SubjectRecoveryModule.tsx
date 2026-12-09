import React, { useState, useMemo, useEffect } from 'react';
import {
  BookMarked,
  Plus,
  Trash2,
  CheckCircle2,
  FileQuestion,
  History,
  FileText,
  Sparkles,
  Download,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import { BacklogSubject, SubjectMarks } from '../types';
import {
  SCHEME_YEARS,
  generateImportantQuestions,
  generatePyqPapers,
  generateModelPaper,
  detectWeakSubjectsForRecovery,
} from '../utils/examPrepEngine';

interface SubjectRecoveryModuleProps {
  subjects: SubjectMarks[];
  studentScheme: string;
  backlogSubjects: BacklogSubject[];
  onSaveBacklogSubjects: (updated: BacklogSubject[]) => void;
}

export const SubjectRecoveryModule: React.FC<SubjectRecoveryModuleProps> = ({
  subjects,
  studentScheme,
  backlogSubjects,
  onSaveBacklogSubjects,
}) => {
  const defaultScheme =
    SCHEME_YEARS.find(s => studentScheme.includes(s.split(' ')[0])) || '2022 Scheme';

  // Form state to create a new uncleared subject
  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [schemeYear, setSchemeYear] = useState(defaultScheme);
  const [formError, setFormError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Active sub-tab in study material viewer
  const [prepTab, setPrepTab] = useState<'important' | 'pyq' | 'model'>('important');
  const [expandedHints, setExpandedHints] = useState<Record<string, boolean>>({});
  const [selectedPyqIdx, setSelectedPyqIdx] = useState<number>(0);

  // Auto-detected weak IA subjects not already in backlogSubjects
  const iaSuggestedSubjects = useMemo(
    () => detectWeakSubjectsForRecovery(subjects, defaultScheme),
    [subjects, defaultScheme]
  );

  // Combined list of custom backlog subjects + suggested weak IA subjects (deduplicated by code)
  const combinedSubjects = useMemo(() => {
    const existingCodes = new Set(backlogSubjects.map(b => b.code.toUpperCase()));
    const merged = [...backlogSubjects];
    iaSuggestedSubjects.forEach(s => {
      if (!existingCodes.has(s.code.toUpperCase())) {
        merged.push(s);
      }
    });
    return merged;
  }, [backlogSubjects, iaSuggestedSubjects]);

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(() => {
    return combinedSubjects[0]?.id || '';
  });

  useEffect(() => {
    if (!selectedSubjectId && combinedSubjects.length > 0) {
      setSelectedSubjectId(combinedSubjects[0].id);
    } else if (
      selectedSubjectId &&
      !combinedSubjects.some(s => s.id === selectedSubjectId)
    ) {
      setSelectedSubjectId(combinedSubjects[0]?.id || '');
    }
  }, [combinedSubjects, selectedSubjectId]);

  const activeSubject = useMemo(
    () => combinedSubjects.find(s => s.id === selectedSubjectId) || combinedSubjects[0] || null,
    [combinedSubjects, selectedSubjectId]
  );

  // Generate prep materials for the currently selected subject
  const importantQuestions = useMemo(() => {
    if (!activeSubject) return [];
    return generateImportantQuestions(
      activeSubject.name,
      activeSubject.code,
      activeSubject.schemeYear
    );
  }, [activeSubject]);

  const pyqPapers = useMemo(() => {
    if (!activeSubject) return [];
    return generatePyqPapers(activeSubject.name, activeSubject.code, activeSubject.schemeYear);
  }, [activeSubject]);

  const modelPaper = useMemo(() => {
    if (!activeSubject) return null;
    return generateModelPaper(activeSubject.name, activeSubject.code, activeSubject.schemeYear);
  }, [activeSubject]);

  const handleCreateBacklogSubject = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanName = subjectName.trim();
    const cleanCode = subjectCode.trim().toUpperCase();

    if (!cleanName) {
      setFormError('Please enter the subject name.');
      return;
    }
    if (!cleanCode) {
      setFormError('Please enter the subject code (e.g. BCS502 or 21CS51).');
      return;
    }

    const newItem: BacklogSubject = {
      id: `backlog_${cleanCode}_${Date.now()}`,
      name: cleanName,
      code: cleanCode,
      schemeYear,
      status: 'Uncleared',
      createdAt: new Date().toISOString(),
      source: 'custom',
    };

    const updated = [newItem, ...backlogSubjects];
    onSaveBacklogSubjects(updated);
    setSelectedSubjectId(newItem.id);
    setSubjectName('');
    setSubjectCode('');
    setSelectedPyqIdx(0);
    setToastMsg(`Created recovery pack for ${cleanName} (${cleanCode} • ${schemeYear}).`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleQuickFillBacklog = () => {
    setSubjectName('Theory of Computation');
    setSubjectCode('BCS502');
    setSchemeYear('2022 Scheme');
    setFormError(null);
  };

  const handleToggleCleared = (subj: BacklogSubject) => {
    const existsInSaved = backlogSubjects.some(b => b.id === subj.id);
    let updated: BacklogSubject[];
    if (existsInSaved) {
      updated = backlogSubjects.map(b =>
        b.id === subj.id
          ? { ...b, status: b.status === 'Cleared' ? 'Uncleared' : 'Cleared' }
          : b
      );
    } else {
      updated = [
        { ...subj, status: subj.status === 'Cleared' ? 'Uncleared' : 'Cleared' },
        ...backlogSubjects,
      ];
    }
    onSaveBacklogSubjects(updated);
  };

  const handleDeleteBacklog = (id: string) => {
    const updated = backlogSubjects.filter(b => b.id !== id);
    onSaveBacklogSubjects(updated);
  };

  const toggleHint = (qId: string) => {
    setExpandedHints(prev => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleDownloadModelPaper = () => {
    if (!modelPaper) return;
    const lines: string[] = [
      `====================================================================`,
      `${modelPaper.title}`,
      `Subject: ${modelPaper.subjectName} (${modelPaper.subjectCode})`,
      `Scheme: ${modelPaper.schemeYear} | Max Marks: ${modelPaper.totalMarks} | Time: ${modelPaper.duration}`,
      `====================================================================`,
      '',
      'INSTRUCTIONS:',
      ...modelPaper.instructions.map(ins => `- ${ins}`),
      '',
    ];

    modelPaper.modules.forEach(mod => {
      lines.push(`--------------------------------------------------------------------`);
      lines.push(`${mod.title}`);
      lines.push(`--------------------------------------------------------------------`);
      mod.optionA.forEach(q => lines.push(`  Q${q.qNo}. ${q.text} [${q.marks} Marks]`));
      lines.push('  --- OR ---');
      mod.optionB.forEach(q => lines.push(`  Q${q.qNo}. ${q.text} [${q.marks} Marks]`));
      lines.push('');
    });

    lines.push('====================================================================');
    lines.push('HIGH-YIELD IMPORTANT QUESTIONS SUMMARY');
    lines.push('====================================================================');
    importantQuestions.forEach((iq, i) => {
      lines.push(`${i + 1}. [${iq.module} - ${iq.marks}M] ${iq.question}`);
      lines.push(`   Strategy Hint: ${iq.answerHint}`);
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${modelPaper.subjectCode}_${modelPaper.schemeYear.replace(/\s+/g, '_')}_ModelPaper.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-amber-400" />
            <h1 className="text-lg font-bold text-white">
              Subject Recovery, Important Questions & PYQ Hub
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Struggling to clear a paper? Add any subject with its subject code and scheme year to get targeted Important Questions, Previous Year Questions (PYQs), and Model Papers
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs shrink-0">
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 font-semibold">
            {combinedSubjects.filter(s => s.status === 'Uncleared').length} Active Recovery Subjects
          </span>
        </div>
      </div>

      {toastMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300">
          <span>{toastMsg}</span>
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        </div>
      )}

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Create Backlog Subject Form & Saved Subjects List */}
        <div className="space-y-5">
          {/* Create Subject Card */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-400" />
                <span>Add Uncleared / Target Subject</span>
              </h2>
              <button
                type="button"
                onClick={handleQuickFillBacklog}
                className="text-[11px] font-medium text-indigo-300 hover:text-indigo-200 px-2 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20"
              >
                Sample Fill
              </button>
            </div>

            {formError && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateBacklogSubject} className="space-y-3 text-xs">
              <div>
                <label htmlFor="recovery-subj-name" className="block text-slate-300 font-medium mb-1">
                  Subject Name *
                </label>
                <input
                  id="recovery-subj-name"
                  type="text"
                  required
                  value={subjectName}
                  onChange={e => setSubjectName(e.target.value)}
                  placeholder="e.g. Theory of Computation"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="recovery-subj-code" className="block text-slate-300 font-medium mb-1">
                    Subject Code *
                  </label>
                  <input
                    id="recovery-subj-code"
                    type="text"
                    required
                    value={subjectCode}
                    onChange={e => setSubjectCode(e.target.value.toUpperCase())}
                    placeholder="e.g. BCS502"
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono uppercase placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label htmlFor="recovery-scheme-year" className="block text-slate-300 font-medium mb-1">
                    Scheme Year *
                  </label>
                  <select
                    id="recovery-scheme-year"
                    value={schemeYear}
                    onChange={e => setSchemeYear(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {SCHEME_YEARS.map(yr => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-2 shadow-md shadow-indigo-500/20 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Create Subject & Generate Prep</span>
              </button>
            </form>
          </div>

          {/* Subjects List Card */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-3">
            <h2 className="text-sm font-bold text-white">Your Recovery Subjects</h2>
            <p className="text-[11px] text-slate-400">
              Select a subject to load its Important Questions, PYQs & Model Paper.
            </p>

            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {combinedSubjects.map(subj => {
                const isSelected = activeSubject?.id === subj.id;
                return (
                  <div
                    key={subj.id}
                    className={`p-3.5 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-indigo-600/15 border-indigo-500 shadow-sm'
                        : 'bg-slate-800/50 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSubjectId(subj.id);
                          setSelectedPyqIdx(0);
                        }}
                        className="text-left flex-1 min-w-0"
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-[11px] font-bold text-indigo-300">
                            {subj.code}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                            {subj.schemeYear}
                          </span>
                          {subj.source === 'ia_flagged' && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-rose-500/15 text-rose-300">
                              Weak IA
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-white mt-1 truncate">
                          {subj.name}
                        </p>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleCleared(subj)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all ${
                            subj.status === 'Cleared'
                              ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300'
                              : 'bg-amber-500/15 border-amber-500/30 text-amber-300 hover:bg-emerald-500/15 hover:text-emerald-300'
                          }`}
                          title="Toggle Cleared Status"
                        >
                          {subj.status}
                        </button>

                        {subj.source === 'custom' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteBacklog(subj.id)}
                            aria-label={`Delete ${subj.name}`}
                            className="p-1 text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {combinedSubjects.length === 0 && (
                <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 text-center text-xs text-slate-400">
                  No uncleared subjects yet. Use the form above to add any subject with its code and scheme year.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Exam Prep Viewer */}
        <div className="lg:col-span-2">
          {activeSubject ? (
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-5">
              {/* Active Subject Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-indigo-500/20 border border-indigo-500/30 font-mono text-xs font-bold text-indigo-300">
                      {activeSubject.code}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-xs font-semibold text-amber-300">
                      {activeSubject.schemeYear}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-white mt-1.5">{activeSubject.name}</h2>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadModelPaper}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 self-start sm:self-auto transition-all"
                >
                  <Download className="w-3.5 h-3.5 text-sky-400" />
                  <span>Download Prep & Model Paper</span>
                </button>
              </div>

              {/* Sub-Navigation Tabs */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPrepTab('important')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                    prepTab === 'important'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-800/70 text-slate-400 hover:text-white'
                  }`}
                >
                  <FileQuestion className="w-3.5 h-3.5" />
                  <span>Important Questions ({importantQuestions.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPrepTab('pyq')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                    prepTab === 'pyq'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-800/70 text-slate-400 hover:text-white'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Previous Year Questions ({pyqPapers.length} Sessions)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPrepTab('model')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                    prepTab === 'model'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-800/70 text-slate-400 hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Model Question Paper (100M)</span>
                </button>
              </div>

              {/* SUB-TAB 1: IMPORTANT QUESTIONS */}
              {prepTab === 'important' && (
                <div className="space-y-3.5">
                  {importantQuestions.map((iq, idx) => {
                    const isOpen = !!expandedHints[iq.id];
                    return (
                      <div
                        key={iq.id}
                        className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/70 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-semibold">
                              {iq.module}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-semibold">
                              {iq.frequency}
                            </span>
                          </div>
                          <span className="font-mono font-bold text-emerald-400">
                            {iq.marks} Marks
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm font-medium text-slate-100 leading-relaxed">
                          {idx + 1}. {iq.question}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap gap-1.5">
                            {iq.keyConcepts.map(kc => (
                              <span
                                key={kc}
                                className="px-2 py-0.5 rounded bg-slate-900 text-slate-400 text-[10px] border border-slate-800"
                              >
                                {kc}
                              </span>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleHint(iq.id)}
                            className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1"
                          >
                            <Lightbulb className="w-3.5 h-3.5" />
                            <span>{isOpen ? 'Hide Answer Strategy' : 'View Answer Strategy'}</span>
                            {isOpen ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {isOpen && (
                          <div className="p-3 rounded-lg bg-sky-500/10 border border-sky-500/20 text-xs text-sky-200 leading-relaxed">
                            <strong>Scoring Strategy:</strong> {iq.answerHint}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SUB-TAB 2: PREVIOUS YEAR QUESTIONS (PYQs) */}
              {prepTab === 'pyq' && (
                <div className="space-y-4">
                  {/* Session Selector */}
                  <div className="flex flex-wrap gap-2">
                    {pyqPapers.map((paper, idx) => (
                      <button
                        key={paper.id}
                        type="button"
                        onClick={() => setSelectedPyqIdx(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          selectedPyqIdx === idx
                            ? 'bg-sky-600/25 border-sky-500 text-sky-200'
                            : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                        }`}
                      >
                        {paper.session} ({paper.schemeYear})
                      </button>
                    ))}
                  </div>

                  {pyqPapers[selectedPyqIdx] && (
                    <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/70 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs">
                        <span className="font-bold text-white">
                          VTU Examination — {pyqPapers[selectedPyqIdx].session}
                        </span>
                        <span className="font-mono text-indigo-300">
                          {pyqPapers[selectedPyqIdx].subjectCode} • {pyqPapers[selectedPyqIdx].schemeYear}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {pyqPapers[selectedPyqIdx].questions.map(pq => (
                          <div
                            key={pq.qNo}
                            className="p-3 rounded-lg bg-slate-900/70 border border-slate-800 flex items-start justify-between gap-3 text-xs"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-sky-400">Q{pq.qNo}</span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                                  {pq.module}
                                </span>
                              </div>
                              <p className="text-slate-200 leading-relaxed">{pq.text}</p>
                            </div>
                            <span className="font-mono font-bold text-slate-400 shrink-0">
                              [{pq.marks}M]
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SUB-TAB 3: MODEL QUESTION PAPER */}
              {prepTab === 'model' && modelPaper && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold text-white text-sm">{modelPaper.title}</h3>
                      <span className="font-mono text-emerald-400 font-bold">
                        Max Marks: {modelPaper.totalMarks} • {modelPaper.duration}
                      </span>
                    </div>
                    <ul className="space-y-1 text-[11px] text-slate-400 list-disc list-inside">
                      {modelPaper.instructions.map((ins, i) => (
                        <li key={i}>{ins}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4">
                    {modelPaper.modules.map(mod => (
                      <div
                        key={mod.moduleNo}
                        className="p-4 rounded-xl bg-slate-800/30 border border-slate-800 space-y-3 text-xs"
                      >
                        <h4 className="font-bold text-indigo-300 border-b border-slate-800 pb-2">
                          {mod.title}
                        </h4>

                        <div className="space-y-2">
                          {mod.optionA.map(q => (
                            <div key={q.qNo} className="flex items-start justify-between gap-3">
                              <p className="text-slate-200">
                                <span className="font-mono font-bold text-sky-400 mr-2">
                                  {q.qNo}.
                                </span>
                                {q.text}
                              </p>
                              <span className="font-mono text-slate-400 shrink-0">[{q.marks}M]</span>
                            </div>
                          ))}
                        </div>

                        <div className="text-center text-[10px] font-bold tracking-widest text-amber-400 py-1 border-y border-slate-800/70">
                          OR
                        </div>

                        <div className="space-y-2">
                          {mod.optionB.map(q => (
                            <div key={q.qNo} className="flex items-start justify-between gap-3">
                              <p className="text-slate-200">
                                <span className="font-mono font-bold text-purple-400 mr-2">
                                  {q.qNo}.
                                </span>
                                {q.text}
                              </p>
                              <span className="font-mono text-slate-400 shrink-0">[{q.marks}M]</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-10 rounded-2xl bg-slate-900/70 border border-slate-800 text-center space-y-3">
              <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
              <h3 className="text-base font-bold text-white">
                Add a Subject to Unlock Important Questions, PYQs & Model Papers
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Enter any subject you need help clearing on the left (Subject Name, Subject Code, and Scheme Year) — or enter IA marks to automatically detect weak subjects.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
