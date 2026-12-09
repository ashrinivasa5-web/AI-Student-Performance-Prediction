import React, { useState, useMemo } from 'react';
import {
  FileText,
  Sparkles,
  Download,
  Printer,
  Copy,
  Check,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  FolderGit2,
  Award,
  User,
  RefreshCw,
} from 'lucide-react';
import {
  StudentProfile,
  PredictionResult,
  CareerRoleMatch,
  StudentSkill,
  StudentResume,
  ResumeProject,
  ResumeExperience,
  ResumeCertification,
} from '../types';
import {
  createDefaultResumeFromProfile,
  buildTailoredSummary,
  calculateResumeAtsAudit,
  generateResumePlainText,
} from '../utils/resumeEngine';

interface ResumeBuilderModuleProps {
  student: StudentProfile;
  prediction: PredictionResult;
  careers: CareerRoleMatch[];
  skills: StudentSkill[];
  resume: StudentResume | null;
  onSaveResume: (updated: StudentResume) => void;
}

export const ResumeBuilderModule: React.FC<ResumeBuilderModuleProps> = ({
  student,
  prediction,
  careers,
  skills,
  resume,
  onSaveResume,
}) => {
  const topCareer = careers[0];
  const activeResume: StudentResume = useMemo(
    () =>
      resume ||
      createDefaultResumeFromProfile(student, prediction, topCareer, skills),
    [resume, student, prediction, topCareer, skills]
  );

  const [editorTab, setEditorTab] = useState<'profile' | 'projects' | 'experience' | 'certs'>('profile');
  const [copied, setCopied] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Add Project form state
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjStack, setNewProjStack] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjGithub, setNewProjGithub] = useState('');

  // Add Experience form state
  const [newExpRole, setNewExpRole] = useState('');
  const [newExpOrg, setNewExpOrg] = useState('');
  const [newExpDur, setNewExpDur] = useState('');
  const [newExpHighlights, setNewExpHighlights] = useState('');

  // Add Certification form state
  const [newCertName, setNewCertName] = useState('');
  const [newCertIssuer, setNewCertIssuer] = useState('');
  const [newCertYear, setNewCertYear] = useState('2026');

  const selectedCareerObj =
    careers.find(c => c.title.toLowerCase() === activeResume.targetRole.toLowerCase()) ||
    topCareer;

  const atsAudit = useMemo(
    () => calculateResumeAtsAudit(activeResume, skills, selectedCareerObj),
    [activeResume, skills, selectedCareerObj]
  );

  const updateResume = (patch: Partial<StudentResume>) => {
    const next: StudentResume = {
      ...activeResume,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    onSaveResume(next);
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleSyncFromProfile = () => {
    const fresh = createDefaultResumeFromProfile(student, prediction, topCareer, skills);
    onSaveResume(fresh);
    showToast('Resume synced with your latest USN profile, SGPA, and AI skills!');
  };

  const handleTailorSummary = () => {
    const tailored = buildTailoredSummary(
      activeResume.targetRole,
      activeResume.branch,
      activeResume.semester,
      skills,
      activeResume.cgpaOrSgpa
    );
    updateResume({ summary: tailored });
    showToast(`Summary tailored for ${activeResume.targetRole}!`);
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjTitle.trim() || !newProjDesc.trim()) return;
    const item: ResumeProject = {
      id: `proj_${Date.now()}`,
      title: newProjTitle.trim(),
      techStack: newProjStack.trim() || 'Python, React',
      description: newProjDesc.trim(),
      githubUrl: newProjGithub.trim() || undefined,
    };
    updateResume({ projects: [item, ...activeResume.projects] });
    setNewProjTitle('');
    setNewProjStack('');
    setNewProjDesc('');
    setNewProjGithub('');
    showToast('Project added to your resume.');
  };

  const handleDeleteProject = (id: string) => {
    updateResume({
      projects: activeResume.projects.filter(p => p.id !== id),
    });
  };

  const handleAddExperience = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpRole.trim() || !newExpOrg.trim()) return;
    const item: ResumeExperience = {
      id: `exp_${Date.now()}`,
      role: newExpRole.trim(),
      organization: newExpOrg.trim(),
      duration: newExpDur.trim() || '2025',
      highlights: newExpHighlights.trim() || 'Contributed to software architecture and feature delivery.',
    };
    updateResume({ experiences: [item, ...activeResume.experiences] });
    setNewExpRole('');
    setNewExpOrg('');
    setNewExpDur('');
    setNewExpHighlights('');
    showToast('Experience added to your resume.');
  };

  const handleDeleteExperience = (id: string) => {
    updateResume({
      experiences: activeResume.experiences.filter(ex => ex.id !== id),
    });
  };

  const handleAddCertification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCertName.trim()) return;
    const item: ResumeCertification = {
      id: `cert_${Date.now()}`,
      name: newCertName.trim(),
      issuer: newCertIssuer.trim() || 'NPTEL / Coursera',
      year: newCertYear.trim() || '2026',
    };
    updateResume({ certifications: [item, ...activeResume.certifications] });
    setNewCertName('');
    setNewCertIssuer('');
    showToast('Certification added to your resume.');
  };

  const handleDeleteCertification = (id: string) => {
    updateResume({
      certifications: activeResume.certifications.filter(c => c.id !== id),
    });
  };

  const handleCopyPlainText = () => {
    const text = generateResumePlainText(activeResume, skills);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    const text = generateResumePlainText(activeResume, skills);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeResume.usn}_${activeResume.fullName.replace(/\s+/g, '_')}_Resume.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Banner (hidden when printing PDF) */}
      <div className="print:hidden p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold text-white">
              Interview Resume Builder & ATS Readiness
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Auto-populated from your VTU academic score, technical skills, and AI target role — edit details and export for campus interviews
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Template Switcher */}
          <div className="flex items-center rounded-xl bg-slate-800 p-1 border border-slate-700">
            <button
              type="button"
              onClick={() => updateResume({ template: 'classic' })}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                activeResume.template === 'classic'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Classic ATS
            </button>
            <button
              type="button"
              onClick={() => updateResume({ template: 'modern' })}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                activeResume.template === 'modern'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Modern Tech
            </button>
          </div>

          <button
            type="button"
            onClick={handleSyncFromProfile}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold flex items-center gap-1.5 transition-all"
            title="Reset and pull latest SGPA, Skills, and Career Role"
          >
            <RefreshCw className="w-3.5 h-3.5 text-sky-400" />
            <span>Sync AI Profile</span>
          </button>

          <button
            type="button"
            onClick={handleCopyPlainText}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold flex items-center gap-1.5 transition-all"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span>{copied ? 'Copied!' : 'Copy Text'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold flex items-center gap-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Download .txt</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-500/20 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="print:hidden p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300">
          <span>{toastMsg}</span>
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        </div>
      )}

      {/* ATS Interview Readiness Score Card (hidden when printing) */}
      <div className="print:hidden p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Interview & ATS Readiness Score</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Evaluated against {activeResume.targetRole} hiring benchmarks
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                atsAudit.readinessLabel === 'Interview Ready'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : atsAudit.readinessLabel === 'Strong Draft'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}
            >
              {atsAudit.readinessLabel}
            </span>
            <span className="text-2xl font-black font-mono text-white" data-testid="resume-ats-score">
              {atsAudit.score}%
            </span>
          </div>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              atsAudit.score >= 80
                ? 'bg-emerald-500'
                : atsAudit.score >= 60
                ? 'bg-sky-500'
                : 'bg-amber-500'
            }`}
            style={{ width: `${atsAudit.score}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-[11px]">
          {atsAudit.checks.map((chk, idx) => (
            <div
              key={idx}
              className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                chk.passed
                  ? 'bg-emerald-500/5 border-emerald-500/20 text-slate-200'
                  : 'bg-amber-500/5 border-amber-500/20 text-amber-200'
              }`}
            >
              {chk.passed ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
              )}
              <div>
                <p className="font-semibold">{chk.label}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{chk.tip}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Split Builder + Live A4 Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Editor Panel (5 cols, hidden when printing) */}
        <div className="lg:col-span-5 print:hidden space-y-4">
          {/* Sub-tabs */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setEditorTab('profile')}
              className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
                editorTab === 'profile' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorTab('projects')}
              className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
                editorTab === 'projects' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>Projects</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorTab('experience')}
              className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
                editorTab === 'experience' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Exp</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorTab('certs')}
              className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
                editorTab === 'certs' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Certs</span>
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4 text-xs">
            {/* TAB 1: PROFILE & TARGET ROLE */}
            {editorTab === 'profile' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="resume-fullname" className="block text-slate-300 font-medium mb-1">
                      Full Name
                    </label>
                    <input
                      id="resume-fullname"
                      type="text"
                      value={activeResume.fullName}
                      onChange={e => updateResume({ fullName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="resume-phone" className="block text-slate-300 font-medium mb-1">
                      Phone Number
                    </label>
                    <input
                      id="resume-phone"
                      type="text"
                      value={activeResume.phone}
                      onChange={e => updateResume({ phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="resume-email" className="block text-slate-300 font-medium mb-1">
                      Email
                    </label>
                    <input
                      id="resume-email"
                      type="email"
                      value={activeResume.email}
                      onChange={e => updateResume({ email: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="resume-location" className="block text-slate-300 font-medium mb-1">
                      Location
                    </label>
                    <input
                      id="resume-location"
                      type="text"
                      value={activeResume.location}
                      onChange={e => updateResume({ location: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="resume-github" className="block text-slate-300 font-medium mb-1">
                      GitHub URL
                    </label>
                    <input
                      id="resume-github"
                      type="text"
                      value={activeResume.githubUrl}
                      onChange={e => updateResume({ githubUrl: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="resume-linkedin" className="block text-slate-300 font-medium mb-1">
                      LinkedIn URL
                    </label>
                    <input
                      id="resume-linkedin"
                      type="text"
                      value={activeResume.linkedinUrl}
                      onChange={e => updateResume({ linkedinUrl: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="resume-college" className="block text-slate-300 font-medium mb-1">
                    College / University Name
                  </label>
                  <input
                    id="resume-college"
                    type="text"
                    value={activeResume.college}
                    onChange={e => updateResume({ college: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="resume-sgpa" className="block text-slate-300 font-medium mb-1">
                      SGPA / CGPA
                    </label>
                    <input
                      id="resume-sgpa"
                      type="text"
                      value={activeResume.cgpaOrSgpa}
                      onChange={e => updateResume({ cgpaOrSgpa: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="resume-grad-year" className="block text-slate-300 font-medium mb-1">
                      Graduation Year
                    </label>
                    <input
                      id="resume-grad-year"
                      type="text"
                      value={activeResume.graduationYear}
                      onChange={e => updateResume({ graduationYear: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="resume-target-role" className="text-slate-300 font-medium">
                      Target Interview Role
                    </label>
                    <button
                      type="button"
                      onClick={handleTailorSummary}
                      className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Auto-Tailor Summary</span>
                    </button>
                  </div>
                  <select
                    id="resume-target-role"
                    value={activeResume.targetRole}
                    onChange={e => updateResume({ targetRole: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {careers.map(c => (
                      <option key={c.id} value={c.title}>
                        {c.title} ({c.matchScore}% Match)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="resume-summary" className="block text-slate-300 font-medium mb-1">
                    Professional Summary
                  </label>
                  <textarea
                    id="resume-summary"
                    rows={4}
                    value={activeResume.summary}
                    onChange={e => updateResume({ summary: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
                  />
                </div>
              </div>
            )}

            {/* TAB 2: PROJECTS */}
            {editorTab === 'projects' && (
              <div className="space-y-4">
                <form onSubmit={handleAddProject} className="space-y-2.5 pb-4 border-b border-slate-800">
                  <h3 className="font-bold text-white">Add Interview Project</h3>
                  <div>
                    <label htmlFor="proj-title" className="block text-slate-300 mb-1">
                      Project Title *
                    </label>
                    <input
                      id="proj-title"
                      type="text"
                      required
                      value={newProjTitle}
                      onChange={e => setNewProjTitle(e.target.value)}
                      placeholder="e.g. Smart Traffic Sign Recognition"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="proj-stack" className="block text-slate-300 mb-1">
                      Tech Stack
                    </label>
                    <input
                      id="proj-stack"
                      type="text"
                      value={newProjStack}
                      onChange={e => setNewProjStack(e.target.value)}
                      placeholder="e.g. Python, PyTorch, OpenCV, FastAPI"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="proj-desc" className="block text-slate-300 mb-1">
                      Impact & Description *
                    </label>
                    <textarea
                      id="proj-desc"
                      rows={2}
                      required
                      value={newProjDesc}
                      onChange={e => setNewProjDesc(e.target.value)}
                      placeholder="Trained CNN achieving 96% validation accuracy and deployed real-time inference API."
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="proj-github" className="block text-slate-300 mb-1">
                      GitHub Link (Optional)
                    </label>
                    <input
                      id="proj-github"
                      type="text"
                      value={newProjGithub}
                      onChange={e => setNewProjGithub(e.target.value)}
                      placeholder="github.com/username/project"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Project</span>
                  </button>
                </form>

                <div className="space-y-2.5">
                  {activeResume.projects.map(proj => (
                    <div
                      key={proj.id}
                      className="p-3 rounded-xl bg-slate-800/50 border border-slate-800 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate">{proj.title}</p>
                        <p className="text-[11px] text-indigo-300 truncate">{proj.techStack}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(proj.id)}
                        aria-label={`Delete project ${proj.title}`}
                        className="p-1 text-slate-500 hover:text-rose-400 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: EXPERIENCE / INTERNSHIPS */}
            {editorTab === 'experience' && (
              <div className="space-y-4">
                <form onSubmit={handleAddExperience} className="space-y-2.5 pb-4 border-b border-slate-800">
                  <h3 className="font-bold text-white">Add Internship / Experience</h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="exp-role" className="block text-slate-300 mb-1">
                        Role *
                      </label>
                      <input
                        id="exp-role"
                        type="text"
                        required
                        value={newExpRole}
                        onChange={e => setNewExpRole(e.target.value)}
                        placeholder="ML Intern"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="exp-dur" className="block text-slate-300 mb-1">
                        Duration
                      </label>
                      <input
                        id="exp-dur"
                        type="text"
                        value={newExpDur}
                        onChange={e => setNewExpDur(e.target.value)}
                        placeholder="Jul - Sep 2025"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="exp-org" className="block text-slate-300 mb-1">
                      Organization *
                    </label>
                    <input
                      id="exp-org"
                      type="text"
                      required
                      value={newExpOrg}
                      onChange={e => setNewExpOrg(e.target.value)}
                      placeholder="Tech Innovations Pvt Ltd"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="exp-highlights" className="block text-slate-300 mb-1">
                      Key Contributions
                    </label>
                    <textarea
                      id="exp-highlights"
                      rows={2}
                      value={newExpHighlights}
                      onChange={e => setNewExpHighlights(e.target.value)}
                      placeholder="Built automated test suites and REST APIs reducing latency by 25%."
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Experience</span>
                  </button>
                </form>

                <div className="space-y-2.5">
                  {activeResume.experiences.map(exp => (
                    <div
                      key={exp.id}
                      className="p-3 rounded-xl bg-slate-800/50 border border-slate-800 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate">{exp.role}</p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {exp.organization} • {exp.duration}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteExperience(exp.id)}
                        aria-label={`Delete experience ${exp.role}`}
                        className="p-1 text-slate-500 hover:text-rose-400 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: CERTIFICATIONS */}
            {editorTab === 'certs' && (
              <div className="space-y-4">
                <form onSubmit={handleAddCertification} className="space-y-2.5 pb-4 border-b border-slate-800">
                  <h3 className="font-bold text-white">Add Certification / Award</h3>
                  <div>
                    <label htmlFor="cert-name" className="block text-slate-300 mb-1">
                      Certification Name *
                    </label>
                    <input
                      id="cert-name"
                      type="text"
                      required
                      value={newCertName}
                      onChange={e => setNewCertName(e.target.value)}
                      placeholder="e.g. AWS Certified Cloud Practitioner"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="cert-issuer" className="block text-slate-300 mb-1">
                        Issuer
                      </label>
                      <input
                        id="cert-issuer"
                        type="text"
                        value={newCertIssuer}
                        onChange={e => setNewCertIssuer(e.target.value)}
                        placeholder="Amazon Web Services"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="cert-year" className="block text-slate-300 mb-1">
                        Year
                      </label>
                      <input
                        id="cert-year"
                        type="text"
                        value={newCertYear}
                        onChange={e => setNewCertYear(e.target.value)}
                        placeholder="2026"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Certification</span>
                  </button>
                </form>

                <div className="space-y-2.5">
                  {activeResume.certifications.map(cert => (
                    <div
                      key={cert.id}
                      className="p-3 rounded-xl bg-slate-800/50 border border-slate-800 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate">{cert.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {cert.issuer} ({cert.year})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCertification(cert.id)}
                        aria-label={`Delete certification ${cert.name}`}
                        className="p-1 text-slate-500 hover:text-rose-400 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Live Resume Paper Preview (7 cols, full width when printing) */}
        <div className="lg:col-span-7 print:col-span-12">
          <div
            data-testid="resume-paper-preview"
            className="bg-white text-slate-900 rounded-2xl print:rounded-none shadow-2xl print:shadow-none p-6 sm:p-10 space-y-5 border border-slate-200 print:border-none"
          >
            {/* Header */}
            <header
              className={`pb-4 border-b-2 ${
                activeResume.template === 'modern'
                  ? 'border-indigo-600'
                  : 'border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 uppercase">
                    {activeResume.fullName}
                  </h2>
                  <p
                    className={`text-sm font-bold mt-0.5 ${
                      activeResume.template === 'modern' ? 'text-indigo-700' : 'text-slate-700'
                    }`}
                  >
                    {activeResume.targetRole} • USN: {activeResume.usn}
                  </p>
                </div>
                <div className="text-[11px] text-slate-600 sm:text-right space-y-0.5">
                  <p>{activeResume.email} • {activeResume.phone}</p>
                  <p>{activeResume.location}</p>
                  <p className="font-medium text-slate-800">
                    {activeResume.githubUrl} | {activeResume.linkedinUrl}
                  </p>
                </div>
              </div>
            </header>

            {/* Professional Summary */}
            <section className="space-y-1.5">
              <h3
                className={`text-xs font-extrabold uppercase tracking-wider ${
                  activeResume.template === 'modern' ? 'text-indigo-700' : 'text-slate-900'
                }`}
              >
                Professional Summary
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">{activeResume.summary}</p>
            </section>

            {/* Education */}
            <section className="space-y-1.5">
              <h3
                className={`text-xs font-extrabold uppercase tracking-wider border-b pb-1 ${
                  activeResume.template === 'modern'
                    ? 'text-indigo-700 border-indigo-100'
                    : 'text-slate-900 border-slate-200'
                }`}
              >
                Education
              </h3>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs pt-1">
                <div>
                  <p className="font-bold text-slate-900">{activeResume.college}</p>
                  <p className="text-slate-700">
                    B.E. in {activeResume.branch} ({activeResume.scheme} • Semester {activeResume.semester})
                  </p>
                </div>
                <div className="sm:text-right mt-1 sm:mt-0">
                  <p className="font-bold text-slate-900">SGPA: {activeResume.cgpaOrSgpa}</p>
                  <p className="text-slate-600">Class of {activeResume.graduationYear}</p>
                </div>
              </div>
            </section>

            {/* Technical Skills */}
            <section className="space-y-1.5">
              <h3
                className={`text-xs font-extrabold uppercase tracking-wider border-b pb-1 ${
                  activeResume.template === 'modern'
                    ? 'text-indigo-700 border-indigo-100'
                    : 'text-slate-900 border-slate-200'
                }`}
              >
                Technical Skills & Core Competencies
              </h3>
              <div className="text-xs text-slate-800 pt-1 space-y-1">
                <p>
                  <strong>Technical Stack: </strong>
                  {skills.length > 0
                    ? skills.map(s => `${s.name} (${s.level})`).join(' • ')
                    : 'Python, Data Structures, SQL, Web Development'}
                </p>
                <p>
                  <strong>Interpersonal & Soft Skills: </strong>
                  {activeResume.softSkills.join(' • ')}
                </p>
              </div>
            </section>

            {/* Projects */}
            <section className="space-y-2">
              <h3
                className={`text-xs font-extrabold uppercase tracking-wider border-b pb-1 ${
                  activeResume.template === 'modern'
                    ? 'text-indigo-700 border-indigo-100'
                    : 'text-slate-900 border-slate-200'
                }`}
              >
                Engineering Projects
              </h3>
              <div className="space-y-2.5 pt-1">
                {activeResume.projects.map(proj => (
                  <div key={proj.id} className="text-xs space-y-0.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-bold text-slate-900">{proj.title}</p>
                      <span className="text-[11px] font-medium text-slate-600">{proj.techStack}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">• {proj.description}</p>
                    {proj.githubUrl && (
                      <p className="text-[11px] text-indigo-700 font-medium">{proj.githubUrl}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Internships & Experience */}
            {activeResume.experiences.length > 0 && (
              <section className="space-y-2">
                <h3
                  className={`text-xs font-extrabold uppercase tracking-wider border-b pb-1 ${
                    activeResume.template === 'modern'
                      ? 'text-indigo-700 border-indigo-100'
                      : 'text-slate-900 border-slate-200'
                  }`}
                >
                  Internships & Experience
                </h3>
                <div className="space-y-2 pt-1">
                  {activeResume.experiences.map(exp => (
                    <div key={exp.id} className="text-xs space-y-0.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-bold text-slate-900">
                          {exp.role} — <span className="font-semibold text-slate-700">{exp.organization}</span>
                        </p>
                        <span className="text-[11px] text-slate-600">{exp.duration}</span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">• {exp.highlights}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Certifications */}
            {activeResume.certifications.length > 0 && (
              <section className="space-y-1.5">
                <h3
                  className={`text-xs font-extrabold uppercase tracking-wider border-b pb-1 ${
                    activeResume.template === 'modern'
                      ? 'text-indigo-700 border-indigo-100'
                      : 'text-slate-900 border-slate-200'
                  }`}
                >
                  Certifications & Achievements
                </h3>
                <ul className="space-y-1 text-xs text-slate-700 pt-1">
                  {activeResume.certifications.map(cert => (
                    <li key={cert.id} className="flex items-center justify-between gap-2">
                      <span>
                        • <strong>{cert.name}</strong> — {cert.issuer}
                      </span>
                      <span className="text-[11px] text-slate-600 shrink-0">{cert.year}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
