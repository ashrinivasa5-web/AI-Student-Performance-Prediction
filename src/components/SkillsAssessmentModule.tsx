import React, { useState } from 'react';
import {
  Code2,
  CheckCircle2,
  Plus,
  Trash2,
  Sparkles,
  Award,
  HelpCircle,
  ArrowRight,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { StudentSkill, SkillLevel, QuizQuestion } from '../types';
import { SKILL_QUIZ_QUESTIONS } from '../utils/vtuData';

interface SkillsAssessmentModuleProps {
  skills: StudentSkill[];
  onSaveSkills: (updatedSkills: StudentSkill[]) => void;
  onEarnBadge?: (badgeId: string) => void;
}

export const SkillsAssessmentModule: React.FC<SkillsAssessmentModuleProps> = ({
  skills,
  onSaveSkills,
  onEarnBadge,
}) => {
  const [currentSkills, setCurrentSkills] = useState<StudentSkill[]>(skills);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState<StudentSkill['category']>('Programming');
  const [newSkillLevel, setNewSkillLevel] = useState<SkillLevel>('Intermediate');

  // Interactive Quiz State
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  // Update skill proficiency level
  const handleLevelChange = (index: number, newLevel: SkillLevel) => {
    const updated = [...currentSkills];
    const scoreMap: Record<SkillLevel, number> = {
      Beginner: 25,
      Intermediate: 50,
      Advanced: 75,
      Expert: 100,
    };
    updated[index] = {
      ...updated[index],
      level: newLevel,
      score: scoreMap[newLevel],
    };
    setCurrentSkills(updated);
    onSaveSkills(updated);
  };

  // Add new skill
  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    const scoreMap: Record<SkillLevel, number> = {
      Beginner: 25,
      Intermediate: 50,
      Advanced: 75,
      Expert: 100,
    };

    const newSkill: StudentSkill = {
      name: newSkillName.trim(),
      category: newSkillCategory,
      level: newSkillLevel,
      score: scoreMap[newSkillLevel],
    };

    const updated = [...currentSkills, newSkill];
    setCurrentSkills(updated);
    onSaveSkills(updated);
    setNewSkillName('');
  };

  // Delete skill
  const handleDeleteSkill = (name: string) => {
    const updated = currentSkills.filter(s => s.name !== name);
    setCurrentSkills(updated);
    onSaveSkills(updated);
  };

  // Select quiz answer
  const handleSelectQuizAnswer = (questionId: number, optionIndex: number) => {
    if (quizSubmitted) return;
    setUserAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  // Submit quiz
  const handleSubmitQuiz = () => {
    let score = 0;
    SKILL_QUIZ_QUESTIONS.forEach(q => {
      if (userAnswers[q.id] === q.correctAnswer) {
        score++;
      }
    });

    setQuizScore(score);
    setQuizSubmitted(true);

    const percentage = Math.round((score / SKILL_QUIZ_QUESTIONS.length) * 100);
    if (percentage >= 70) {
      try {
        confetti({
          particleCount: 70,
          spread: 80,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
      if (onEarnBadge) {
        onEarnBadge('badge_quiz_master');
      }
    }
  };

  // Reset quiz
  const handleResetQuiz = () => {
    setUserAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
  };

  return (
    <div className="space-y-6">
      {/* 1. HEADER */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold text-white">Student Technical Skills & Aptitude Assessment</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Maintain your practical programming stack and validate competencies through interactive knowledge quizzes
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Total Skills:</span>
          <span className="font-mono font-bold text-indigo-400 px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20">
            {currentSkills.length} Competencies
          </span>
        </div>
      </div>

      {/* 2. SKILLS INVENTORY & ADD FORM */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Skills List (2 cols) */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4">
          <h2 className="text-sm font-semibold text-white">Current Skill Inventory & Proficiency</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentSkills.map((skill, idx) => (
              <div
                key={skill.name}
                className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 flex flex-col justify-between space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white text-xs">{skill.name}</span>
                    <p className="text-[10px] text-slate-400">{skill.category}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteSkill(skill.name)}
                    className="text-slate-500 hover:text-rose-400 p-1"
                    title="Remove skill"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Level Selector Buttons */}
                <div className="grid grid-cols-4 gap-1">
                  {(['Beginner', 'Intermediate', 'Advanced', 'Expert'] as SkillLevel[]).map(lvl => (
                    <button
                      key={lvl}
                      onClick={() => handleLevelChange(idx, lvl)}
                      className={`py-1 text-[10px] font-medium rounded transition-all ${
                        skill.level === lvl
                          ? 'bg-indigo-600 text-white font-bold'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {lvl.slice(0, 3)}
                    </button>
                  ))}
                </div>

                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full ${
                      skill.level === 'Expert'
                        ? 'bg-purple-500'
                        : skill.level === 'Advanced'
                        ? 'bg-emerald-500'
                        : skill.level === 'Intermediate'
                        ? 'bg-sky-500'
                        : 'bg-amber-500'
                    }`}
                    style={{ width: `${skill.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {currentSkills.length === 0 && (
            <p className="text-xs text-slate-500 text-center py-6">
              No technical skills listed yet. Add your coding languages and frameworks on the right.
            </p>
          )}
        </div>

        {/* Right: Add Skill Card (1 col) */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-indigo-400" />
            <span>Add Technical Skill</span>
          </h2>

          <form onSubmit={handleAddSkill} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-300 mb-1">Skill Name *</label>
              <input
                type="text"
                required
                value={newSkillName}
                onChange={e => setNewSkillName(e.target.value)}
                placeholder="e.g. PyTorch, Docker, React"
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1">Category</label>
              <select
                value={newSkillCategory}
                onChange={e => setNewSkillCategory(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Programming">Programming Languages</option>
                <option value="AI & ML">Artificial Intelligence & ML</option>
                <option value="Data Science">Data Science & SQL</option>
                <option value="Web & Cloud">Web, Cloud & DevOps</option>
                <option value="Core CS">Core Computer Science</option>
                <option value="Soft Skills">Communication & Leadership</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1">Proficiency Level</label>
              <select
                value={newSkillLevel}
                onChange={e => setNewSkillLevel(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Beginner">Beginner (Foundational concepts)</option>
                <option value="Intermediate">Intermediate (Used in coursework/projects)</option>
                <option value="Advanced">Advanced (Production/System capability)</option>
                <option value="Expert">Expert (Architecture & Optimization)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all shadow-md shadow-indigo-500/20"
            >
              Add to Profile
            </button>
          </form>
        </div>
      </div>

      {/* 3. INTERACTIVE APTITUDE & TECHNICAL QUIZ */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>Interactive Technical & Aptitude Assessment Quiz</span>
            </h2>
            <p className="text-xs text-slate-400">
              Test your knowledge across algorithms, AI/ML, Python, and networks. Score 70%+ to earn the Skill Ace badge!
            </p>
          </div>

          {quizSubmitted && (
            <div className="flex items-center gap-3">
              <div className="px-3 py-1 rounded-xl bg-slate-800 border border-slate-700 text-xs">
                <span className="text-slate-400">Score: </span>
                <span className="font-mono font-bold text-emerald-400">
                  {quizScore} / {SKILL_QUIZ_QUESTIONS.length} (
                  {Math.round((quizScore / SKILL_QUIZ_QUESTIONS.length) * 100)}%)
                </span>
              </div>
              <button
                onClick={handleResetQuiz}
                className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Retry</span>
              </button>
            </div>
          )}
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          {SKILL_QUIZ_QUESTIONS.map((q, qIndex) => {
            const selectedOpt = userAnswers[q.id];
            const isCorrect = selectedOpt === q.correctAnswer;
            return (
              <div
                key={q.id}
                className={`p-4 rounded-xl border text-xs space-y-3 transition-colors ${
                  quizSubmitted
                    ? isCorrect
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : 'bg-rose-500/10 border-rose-500/30'
                    : 'bg-slate-800/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-indigo-400 text-[11px]">
                    Question {qIndex + 1} • {q.category}
                  </span>
                  <span className="text-slate-500 text-[10px]">Tests: {q.skillMapped}</span>
                </div>

                <p className="font-medium text-slate-100 text-xs sm:text-sm">{q.question}</p>

                {/* Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = selectedOpt === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() => handleSelectQuizAnswer(q.id, optIdx)}
                        className={`p-2.5 rounded-lg text-left text-xs transition-all ${
                          quizSubmitted
                            ? optIdx === q.correctAnswer
                              ? 'bg-emerald-600/40 text-emerald-200 border border-emerald-500 font-semibold'
                              : isSelected
                              ? 'bg-rose-600/40 text-rose-200 border border-rose-500'
                              : 'bg-slate-800/40 text-slate-400'
                            : isSelected
                            ? 'bg-indigo-600 text-white font-semibold'
                            : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <span className="font-mono mr-2 text-[11px] opacity-70">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Explanation after submission */}
                {quizSubmitted && (
                  <div className="pt-2 text-[11px] text-slate-300 border-t border-slate-800">
                    <span className="font-semibold text-slate-400">Explanation: </span>
                    <span>{q.explanation}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Submit Quiz Action Button */}
        {!quizSubmitted && (
          <div className="pt-2 flex justify-end">
            <button
              onClick={handleSubmitQuiz}
              disabled={Object.keys(userAnswers).length === 0}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50"
            >
              <span>Submit Assessment & Evaluate</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
