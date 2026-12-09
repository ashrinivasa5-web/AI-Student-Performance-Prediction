import React, { useState } from 'react';
import {
  GraduationCap,
  UserPlus,
  LogIn,
  KeyRound,
  ShieldCheck,
  Sparkles,
  BookOpen,
  ArrowRight,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import { StudentProfile } from '../types';
import { hashPassword } from '../utils/crypto';
import { registerStudent, findStudentByUsn } from '../utils/storage';

interface StudentAuthProps {
  onLoginSuccess: (student: StudentProfile) => void;
  onAdminLogin: () => void;
}

export const StudentAuth: React.FC<StudentAuthProps> = ({ onLoginSuccess, onAdminLogin }) => {
  const [authMode, setAuthMode] = useState<'register' | 'login' | 'admin'>('register');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Registration Form State
  const [regUsn, setRegUsn] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regBranch, setRegBranch] = useState('Computer Science & Engineering');
  const [regScheme, setRegScheme] = useState('VTU 2022 Scheme');
  const [regSemester, setRegSemester] = useState(5);
  const [regInterests, setRegInterests] = useState('AI & Machine Learning, Data Science, Web Development');

  // Login Form State
  const [loginUsn, setLoginUsn] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Admin Login State
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  // Helper to pre-populate sample VTU 5th Sem student details for testing
  const handleQuickFillSample = () => {
    setRegUsn('4XX22CS045');
    setRegName('Arun Kumar V');
    setRegEmail('arun.kumar.cs22@vtu.ac.in');
    setRegPassword('VTU@student2024');
    setRegBranch('Computer Science & Engineering (AIML)');
    setRegScheme('VTU 2022 Scheme');
    setRegSemester(5);
    setRegInterests('AI/ML Engineering, Python, Deep Learning, Cloud Systems');
    setError(null);
    setSuccessMsg('Sample VTU student profile filled! Click "Create Student Account" to register.');
  };

  // Handle Registration
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const cleanUsn = regUsn.trim().toUpperCase();
    if (!cleanUsn) {
      setError('Please provide a valid University Seat Number (USN).');
      return;
    }
    if (!regName.trim()) {
      setError('Student name is required.');
      return;
    }
    if (!regPassword || regPassword.length < 4) {
      setError('Password must be at least 4 characters long.');
      return;
    }

    try {
      setIsSubmitting(true);
      const passwordHash = await hashPassword(regPassword);

      const avatarColors = ['#4f46e5', '#0284c7', '#059669', '#7c3aed', '#d97706'];
      const avatarColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];

      const newStudent: StudentProfile = {
        usn: cleanUsn,
        name: regName.trim(),
        email: regEmail.trim() || `${cleanUsn.toLowerCase()}@vtu.ac.in`,
        passwordHash,
        branch: regBranch,
        scheme: regScheme,
        semester: Number(regSemester),
        avatarColor,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        streakDays: 1,
        xpPoints: 100,
        earnedBadges: ['badge_first_ia'],
      };

      registerStudent(newStudent);
      setSuccessMsg(`Registration successful for ${cleanUsn}! Logging you in...`);

      setTimeout(() => {
        onLoginSuccess(newStudent);
      }, 500);
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const cleanUsn = loginUsn.trim().toUpperCase();
    if (!cleanUsn) {
      setError('Please enter your registered USN.');
      return;
    }
    if (!loginPassword) {
      setError('Please enter your password.');
      return;
    }

    try {
      setIsSubmitting(true);
      const student = findStudentByUsn(cleanUsn);
      if (!student) {
        setError(`No account found for USN "${cleanUsn}". Please register first.`);
        return;
      }

      const inputHash = await hashPassword(loginPassword);
      if (inputHash !== student.passwordHash) {
        setError('Incorrect password. Please verify your credentials.');
        return;
      }

      setSuccessMsg(`Welcome back, ${student.name}! Loading your dashboard...`);
      setTimeout(() => {
        onLoginSuccess(student);
      }, 400);
    } catch (err: any) {
      setError(err.message || 'Login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Admin Login
  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (adminUsername.trim().toLowerCase() === 'admin' && adminPassword === 'admin') {
      onAdminLogin();
    } else {
      setError('Invalid admin credentials. (Hint for evaluation: admin / admin)');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      <div className="w-full max-w-xl">
        {/* Header Hero */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 shadow-xl shadow-indigo-500/20 mb-4 ring-8 ring-indigo-500/10">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            EduPredict <span className="bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">AI</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400 max-w-md mx-auto">
            An Intelligent Student Performance Prediction & AI-Driven Career Guidance Platform for VTU Engineering Students
          </p>

          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/80 text-xs text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Zero Pre-Loaded Records: Register your USN to start</span>
          </div>
        </div>

        {/* Auth Mode Toggle Tabs */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-1.5 shadow-2xl backdrop-blur-xl mb-6 grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => {
              setAuthMode('register');
              setError(null);
              setSuccessMsg(null);
            }}
            className={`py-2.5 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all ${
              authMode === 'register'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>New Student</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAuthMode('login');
              setError(null);
              setSuccessMsg(null);
            }}
            className={`py-2.5 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all ${
              authMode === 'login'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Student Login</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAuthMode('admin');
              setError(null);
              setSuccessMsg(null);
            }}
            className={`py-2.5 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all ${
              authMode === 'admin'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-500/25'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Faculty Admin</span>
          </button>
        </div>

        {/* Card Container */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
          {/* Error Message */}
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-300 text-xs animate-in fade-in">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Success Message */}
          {successMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3 text-emerald-300 text-xs animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* 1. REGISTRATION FORM */}
          {authMode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-semibold text-white">Student Registration</h2>
                  <p className="text-xs text-slate-400">Enroll your USN to unlock performance insights & AI career paths</p>
                </div>
                <button
                  type="button"
                  onClick={handleQuickFillSample}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 rounded-lg transition-all"
                  title="Fills form with sample VTU 5th Sem data for instant testing"
                >
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  <span>Quick Fill Demo</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* USN */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    University Seat Number (USN) *
                  </label>
                  <input
                    type="text"
                    required
                    value={regUsn}
                    onChange={e => setRegUsn(e.target.value.toUpperCase())}
                    placeholder="e.g. 4XX22CS001"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Unique VTU identifier</p>
                </div>

                {/* Name */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Email */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    placeholder="student@vtu.ac.in"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Password (Hashed Securely) *
                  </label>
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={e => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Branch */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Branch</label>
                  <select
                    value={regBranch}
                    onChange={e => setRegBranch(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Computer Science & Engineering">CSE (Core)</option>
                    <option value="Computer Science & Engineering (AIML)">CSE - AI & ML</option>
                    <option value="Computer Science & Engineering (Data Science)">CSE - Data Science</option>
                    <option value="Information Science & Engineering">ISE</option>
                    <option value="Electronics & Communication">ECE</option>
                  </select>
                </div>

                {/* Scheme */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Curriculum Scheme</label>
                  <select
                    value={regScheme}
                    onChange={e => setRegScheme(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="VTU 2022 Scheme">VTU 2022 Scheme</option>
                    <option value="VTU 2021 Scheme">VTU 2021 Scheme</option>
                    <option value="Autonomous 2022">Autonomous Scheme</option>
                  </select>
                </div>

                {/* Semester */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Current Semester</label>
                  <select
                    value={regSemester}
                    onChange={e => setRegSemester(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={3}>3rd Semester</option>
                    <option value={4}>4th Semester</option>
                    <option value={5}>5th Semester (Recommended)</option>
                    <option value={6}>6th Semester</option>
                    <option value={7}>7th Semester</option>
                    <option value={8}>8th Semester</option>
                  </select>
                </div>
              </div>

              {/* Interests */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Technical Interests & Career Aspiration
                </label>
                <input
                  type="text"
                  value={regInterests}
                  onChange={e => setRegInterests(e.target.value)}
                  placeholder="e.g. AI/ML, Cloud Computing, Full Stack Development"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-4 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Registering...' : 'Create Student Account & Enter Dashboard'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-2 text-center">
                <span className="text-xs text-slate-400">Already registered? </span>
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="text-xs font-semibold text-indigo-400 hover:underline"
                >
                  Log in with your USN
                </button>
              </div>
            </form>
          )}

          {/* 2. LOGIN FORM */}
          {authMode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="pb-2 border-b border-slate-800">
                <h2 className="text-base font-semibold text-white">Student Login</h2>
                <p className="text-xs text-slate-400">Enter your credentials to access your performance dashboard</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  University Seat Number (USN)
                </label>
                <input
                  type="text"
                  required
                  value={loginUsn}
                  onChange={e => setLoginUsn(e.target.value.toUpperCase())}
                  placeholder="e.g. 4XX22CS001"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-4 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-2 text-center">
                <span className="text-xs text-slate-400">New student? </span>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className="text-xs font-semibold text-indigo-400 hover:underline"
                >
                  Register here
                </button>
              </div>
            </form>
          )}

          {/* 3. ADMIN / FACULTY LOGIN */}
          {authMode === 'admin' && (
            <form onSubmit={handleAdminAuth} className="space-y-4">
              <div className="pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <h2 className="text-base font-semibold text-white">Institutional Faculty & HOD Portal</h2>
                </div>
                <p className="text-xs text-slate-400">Access class analytics, at-risk alerts, and batch reports</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Admin Username</label>
                <input
                  type="text"
                  required
                  value={adminUsername}
                  onChange={e => setAdminUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Admin Password</label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={e => setAdminPassword(e.target.value)}
                  placeholder="admin"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-[11px] text-slate-300">
                <div className="flex items-center gap-1.5 text-amber-300 font-medium mb-1">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Evaluation Credentials:</span>
                </div>
                <p>Username: <code className="text-amber-200 bg-slate-900 px-1 py-0.5 rounded">admin</code> | Password: <code className="text-amber-200 bg-slate-900 px-1 py-0.5 rounded">admin</code></p>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 transition-all"
              >
                <span>Enter Institutional Faculty Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
