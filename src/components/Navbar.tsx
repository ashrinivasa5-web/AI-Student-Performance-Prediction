import React from 'react';
import {
  GraduationCap,
  Sparkles,
  Flame,
  Award,
  LogOut,
  ShieldAlert,
  BarChart3,
  BookOpen,
  Brain,
  Code2,
  Compass,
  MessageSquare,
  Users,
  Briefcase,
  BookMarked,
  FileText,
} from 'lucide-react';
import { StudentProfile } from '../types';

interface NavbarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  activeStudent: StudentProfile | null;
  isAdmin: boolean;
  onLogout: () => void;
  onToggleAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  activeStudent,
  isAdmin,
  onLogout,
  onToggleAdmin,
}) => {
  const navTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'ia-marks', label: 'Subject IA Marks', icon: BookOpen },
    { id: 'prediction', label: 'AI Prediction & XAI', icon: Brain },
    { id: 'skills', label: 'Skills & Quiz', icon: Code2 },
    { id: 'careers', label: 'Career Matching', icon: Compass },
    { id: 'placements', label: 'Placements', icon: Briefcase },
    { id: 'resume', label: 'Interview Resume', icon: FileText },
    { id: 'exam-recovery', label: 'Exam Recovery & PYQs', icon: BookMarked },
    { id: 'learning-path', label: '30-Day Plan', icon: Sparkles },
    { id: 'assistant', label: 'AI Advisor', icon: MessageSquare },
  ];

  return (
    <header className="print:hidden sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-slate-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                  EduPredict AI
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                  VTU 2022
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Academic Performance & AI Career Guidance
              </p>
            </div>
          </div>

          {/* Student Status & Badges (if student logged in) */}
          {activeStudent && !isAdmin && (
            <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-slate-400">USN:</span>
                <span className="font-mono font-semibold text-slate-200">{activeStudent.usn}</span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-300">Sem {activeStudent.semester}</span>
              </div>

              {/* Streak Pill */}
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium"
                title={`${activeStudent.streakDays || 1} Day Learning Streak`}
              >
                <Flame className="w-4 h-4 fill-amber-400/20 text-amber-400" />
                <span>{activeStudent.streakDays || 1}d Streak</span>
              </div>

              {/* XP Points Pill */}
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-medium"
                title={`${activeStudent.xpPoints || 120} XP Earned`}
              >
                <Award className="w-4 h-4 text-purple-400" />
                <span>{activeStudent.xpPoints || 120} XP</span>
              </div>
            </div>
          )}

          {/* Right Action buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Toggle Admin Portal */}
            <button
              onClick={onToggleAdmin}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                isAdmin
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-sm'
                  : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700 text-slate-300'
              }`}
              title={isAdmin ? 'Switch back to Student Dashboard' : 'Open Faculty / Institutional Admin Portal'}
            >
              <Users className="w-3.5 h-3.5 text-amber-400" />
              <span>{isAdmin ? 'Student View' : 'Admin Portal'}</span>
            </button>

            {/* Logout button */}
            {(activeStudent || isAdmin) && (
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg transition-colors"
                title="Sign out of your session"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation Menu (Visible when student logged in & not admin) */}
        {activeStudent && !isAdmin && (
          <nav className="flex items-center space-x-1 overflow-x-auto py-2 scrollbar-none border-t border-slate-800/60">
            {navTabs.map(tab => {
              const Icon = tab.icon;
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onSelectTab(tab.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
};
