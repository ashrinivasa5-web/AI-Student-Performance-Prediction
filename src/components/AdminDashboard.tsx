import React, { useState } from 'react';
import {
  ShieldCheck,
  Users,
  AlertTriangle,
  Download,
  BookOpen,
  TrendingUp,
  Brain,
  Compass,
  Search,
  Filter,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { StudentProfile } from '../types';
import {
  getRegisteredStudents,
  getStudentSubjects,
  getStudentSkills,
  getStudentInterests,
} from '../utils/storage';
import { predictAcademicPerformance, predictCareerRoles } from '../utils/mlEngine';

interface AdminDashboardProps {
  onSwitchToStudentView: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onSwitchToStudentView }) => {
  const [students, setStudents] = useState<StudentProfile[]>(getRegisteredStudents());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState<'all' | 'at_risk' | 'safe'>('all');

  // Compute stats for each student
  const studentMetrics = students.map(s => {
    const subjects = getStudentSubjects(s.usn, s.semester);
    const skills = getStudentSkills(s.usn);
    const interests = getStudentInterests(s.usn);
    const prediction = predictAcademicPerformance(subjects, skills);
    const careers = predictCareerRoles(subjects, skills, interests);

    return {
      student: s,
      subjects,
      prediction,
      topCareer: careers[0],
    };
  });

  // Filtered list
  const filtered = studentMetrics.filter(item => {
    const matchesSearch =
      item.student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.student.usn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.student.branch.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterRisk === 'at_risk') {
      return item.prediction.riskLevel === 'High' || item.prediction.riskLevel === 'Critical';
    }
    if (filterRisk === 'safe') {
      return item.prediction.riskLevel === 'Low' || item.prediction.riskLevel === 'Moderate';
    }
    return true;
  });

  // Class analytics
  const totalStudents = studentMetrics.length;
  const atRiskCount = studentMetrics.filter(
    m => m.prediction.riskLevel === 'High' || m.prediction.riskLevel === 'Critical'
  ).length;

  const avgPercentage =
    totalStudents > 0
      ? (
          studentMetrics.reduce((sum, m) => sum + m.prediction.predictedPercentage, 0) /
          totalStudents
        ).toFixed(1)
      : '0.0';

  const avgSgpa =
    totalStudents > 0
      ? (
          studentMetrics.reduce((sum, m) => sum + m.prediction.predictedSgpa, 0) /
          totalStudents
        ).toFixed(2)
      : '0.00';

  // Export report to CSV
  const handleExportCsv = () => {
    if (studentMetrics.length === 0) return;

    const headers = [
      'USN',
      'Name',
      'Branch',
      'Semester',
      'Scheme',
      'Predicted SGPA',
      'Predicted %',
      'Category',
      'Risk Level',
      'Weakest Subject',
      'Top Career Recommendation',
      'Career Match %',
    ];

    const rows = studentMetrics.map(m => [
      m.student.usn,
      `"${m.student.name}"`,
      `"${m.student.branch}"`,
      m.student.semester,
      `"${m.student.scheme}"`,
      m.prediction.predictedSgpa,
      m.prediction.predictedPercentage,
      m.prediction.performanceCategory,
      m.prediction.riskLevel,
      `"${m.prediction.weakestSubject}"`,
      `"${m.topCareer?.title || 'N/A'}"`,
      m.topCareer?.matchScore || 0,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `EduPredict_VTU_Class_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const refreshData = () => {
    setStudents(getRegisteredStudents());
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <h1 className="text-lg font-bold text-white">Institutional Faculty & HOD Analytics Portal</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            VTU Class Performance Dashboard • Academic Risk Alerts • Career Alignment Analytics
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={refreshData}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
            title="Refresh database records"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleExportCsv}
            disabled={totalStudents === 0}
            className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Class CSV Report</span>
          </button>
        </div>
      </div>

      {/* Aggregate KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Enrolled Students</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{totalStudents}</div>
          <p className="text-[11px] text-slate-500 mt-2">Active USN student profiles in system</p>
        </div>

        {/* At-Risk Students */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>At-Risk Students</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-rose-400">{atRiskCount}</span>
            <span className="text-xs text-slate-500">
              ({totalStudents > 0 ? Math.round((atRiskCount / totalStudents) * 100) : 0}%)
            </span>
          </div>
          <p className="text-[11px] text-rose-300/80 mt-2">Immediate remedial intervention required</p>
        </div>

        {/* Class SGPA Average */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Class Average SGPA</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-400">{avgSgpa}</span>
            <span className="text-xs text-slate-500">/ 10.0</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Class Average Percentage: {avgPercentage}%</p>
        </div>

        {/* AI Career Alignment */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Top Career Pathway</span>
            <Compass className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-lg font-bold text-white truncate">AI/ML Engineer</div>
          <p className="text-[11px] text-sky-300/80 mt-2">Highest batch placement readiness</p>
        </div>
      </div>

      {/* Student Roster Table & Search Bar */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <h2 className="text-sm font-semibold text-white">Registered Students Directory</h2>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search USN, name, branch..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Filter Toggle */}
            <div className="flex items-center rounded-xl bg-slate-800 p-1 border border-slate-700 text-xs">
              <button
                onClick={() => setFilterRisk('all')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  filterRisk === 'all' ? 'bg-amber-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterRisk('at_risk')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  filterRisk === 'at_risk' ? 'bg-rose-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                At-Risk
              </button>
              <button
                onClick={() => setFilterRisk('safe')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  filterRisk === 'safe' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Good Standing
              </button>
            </div>
          </div>
        </div>

        {/* Directory Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-800/80 text-slate-300 border-b border-slate-700 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3">USN</th>
                <th className="py-3 px-3">Student Name</th>
                <th className="py-3 px-3">Branch & Sem</th>
                <th className="py-3 px-3 text-center">Predicted SGPA</th>
                <th className="py-3 px-3 text-center">Score %</th>
                <th className="py-3 px-3 text-center">Academic Risk</th>
                <th className="py-3 px-3">Weakest Subject</th>
                <th className="py-3 px-3">Top AI Career Match</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map(item => (
                <tr key={item.student.usn} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-3 font-mono font-bold text-amber-300">{item.student.usn}</td>
                  <td className="py-3 px-3 font-medium text-white">{item.student.name}</td>
                  <td className="py-3 px-3 text-slate-400">
                    {item.student.branch.split(' ')[0]} • Sem {item.student.semester}
                  </td>
                  <td className="py-3 px-3 text-center font-mono font-bold text-slate-200">
                    {item.prediction.predictedSgpa}
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-slate-300">
                    {item.prediction.predictedPercentage}%
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        item.prediction.riskLevel === 'Low'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : item.prediction.riskLevel === 'Moderate'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-rose-500/20 text-rose-400'
                      }`}
                    >
                      {item.prediction.riskLevel}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-rose-300 truncate max-w-[140px]" title={item.prediction.weakestSubject}>
                    {item.prediction.weakestSubject.split('(')[0]}
                  </td>
                  <td className="py-3 px-3 text-sky-300 font-medium">
                    {item.topCareer?.title || 'Assessing'} ({item.topCareer?.matchScore || 0}%)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-8 text-slate-400 text-xs">
            {students.length === 0
              ? 'Zero registered students in the database. New students register with their USN from the main portal.'
              : 'No students matching the current filter criteria.'}
          </div>
        )}
      </div>
    </div>
  );
};
