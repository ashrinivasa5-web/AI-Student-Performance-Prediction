import React, { useState, useMemo } from 'react';
import {
  Briefcase,
  Building2,
  MapPin,
  Calendar,
  CheckCircle2,
  XCircle,
  Search,
  Sparkles,
  Award,
  AlertCircle,
  Layers,
  IndianRupee,
  ArrowUpRight,
  FileText,
} from 'lucide-react';
import {
  CareerRoleMatch,
  StudentSkill,
  PlacementApplication,
  PredictionResult,
  RankedCompanyDrive,
} from '../types';
import {
  PLACEMENT_COMPANY_DRIVES,
  rankPlacementDrives,
  applyToCompanyDrive,
  withdrawCompanyApplication,
} from '../utils/placementEngine';

interface PlacementPortalModuleProps {
  careers: CareerRoleMatch[];
  skills: StudentSkill[];
  prediction: PredictionResult;
  applications: PlacementApplication[];
  onSaveApplications: (updated: PlacementApplication[]) => void;
  onOpenResume?: () => void;
}

export const PlacementPortalModule: React.FC<PlacementPortalModuleProps> = ({
  careers,
  skills,
  prediction,
  applications,
  onSaveApplications,
  onOpenResume,
}) => {
  const [viewFilter, setViewFilter] = useState<'all' | 'recommended' | 'applied'>('all');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'info' } | null>(null);
  const [applyModalDrive, setApplyModalDrive] = useState<RankedCompanyDrive | null>(null);
  const [resumeNote, setResumeNote] = useState<string>('');

  const rankedDrives = useMemo(
    () =>
      rankPlacementDrives(
        PLACEMENT_COMPANY_DRIVES,
        careers,
        skills,
        prediction.predictedPercentage
      ),
    [careers, skills, prediction.predictedPercentage]
  );

  const uniqueRoles = useMemo(
    () => Array.from(new Set(PLACEMENT_COMPANY_DRIVES.map(d => d.roleTitle))),
    []
  );

  const appliedDriveIds = useMemo(
    () => new Set(applications.map(a => a.driveId)),
    [applications]
  );

  const filteredDrives = useMemo(() => {
    return rankedDrives.filter(drive => {
      if (viewFilter === 'recommended' && drive.roleMatchScore < 55) return false;
      if (viewFilter === 'applied' && !appliedDriveIds.has(drive.id)) return false;
      if (selectedRoleFilter !== 'all' && drive.roleTitle !== selectedRoleFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          drive.companyName.toLowerCase().includes(q) ||
          drive.roleTitle.toLowerCase().includes(q) ||
          drive.location.toLowerCase().includes(q) ||
          drive.requiredSkills.some(s => s.toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    });
  }, [rankedDrives, viewFilter, selectedRoleFilter, searchQuery, appliedDriveIds]);

  const showToast = (text: string, type: 'success' | 'info' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleConfirmApply = (drive: RankedCompanyDrive, note?: string) => {
    const updated = applyToCompanyDrive(applications, drive, note);
    onSaveApplications(updated);
    setApplyModalDrive(null);
    setResumeNote('');
    showToast(`Application submitted to ${drive.companyName} for ${drive.roleTitle}!`, 'success');
  };

  const handleWithdraw = (drive: RankedCompanyDrive) => {
    const updated = withdrawCompanyApplication(applications, drive.id);
    onSaveApplications(updated);
    showToast(`Withdrew your application from ${drive.companyName}.`, 'info');
  };

  const topMatchedRole = careers[0]?.title || 'AI/ML Engineer';
  const eligibleCount = rankedDrives.filter(d => d.isEligible).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold text-white">Campus & Role-Based Placement Portal</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Discover recruiting drives matched to your AI-recommended roles ({topMatchedRole}), apply directly, or withdraw anytime
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700">
            <span className="text-slate-400">Active Drives: </span>
            <span className="font-mono font-bold text-white">{rankedDrives.length}</span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <span className="text-emerald-300">Eligible: </span>
            <span className="font-mono font-bold text-emerald-400">{eligibleCount}</span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30">
            <span className="text-indigo-300">My Applications: </span>
            <span className="font-mono font-bold text-white" data-testid="applied-count">
              {applications.length}
            </span>
          </div>
          {onOpenResume && (
            <button
              type="button"
              onClick={onOpenResume}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-500/20 transition-all"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Interview Resume</span>
            </button>
          )}
        </div>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between text-xs animate-in fade-in ${
            toastMsg.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
          }`}
        >
          <span>{toastMsg.text}</span>
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
        {/* View Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewFilter('all')}
            className={`px-3 py-1.5 rounded-xl font-semibold transition-all ${
              viewFilter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            All Companies ({rankedDrives.length})
          </button>
          <button
            type="button"
            onClick={() => setViewFilter('recommended')}
            className={`px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5 transition-all ${
              viewFilter === 'recommended'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            <span>Best Role Match</span>
          </button>
          <button
            type="button"
            onClick={() => setViewFilter('applied')}
            className={`px-3 py-1.5 rounded-xl font-semibold transition-all ${
              viewFilter === 'applied'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            My Applications ({applications.length})
          </button>
        </div>

        {/* Role Dropdown & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="flex items-center gap-2">
            <label htmlFor="placement-role-filter" className="text-slate-400 whitespace-nowrap">
              Filter by Role:
            </label>
            <select
              id="placement-role-filter"
              value={selectedRoleFilter}
              onChange={e => setSelectedRoleFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Target Roles</option>
              {uniqueRoles.map(role => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search companies, roles, or skills"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search company, skill, city..."
              className="w-full sm:w-56 pl-8 pr-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Company Drives Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredDrives.map(drive => {
          const isApplied = appliedDriveIds.has(drive.id);
          const applicationRecord = applications.find(a => a.driveId === drive.id);

          return (
            <article
              key={drive.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                isApplied
                  ? 'bg-emerald-950/20 border-emerald-500/40 shadow-md'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 shadow-md'
              }`}
            >
              <div className="space-y-3.5">
                {/* Top Company Info Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-xs text-white shrink-0 shadow-md"
                      style={{ backgroundColor: drive.brandColor }}
                    >
                      {drive.logoInitials}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-bold text-white">{drive.companyName}</h2>
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                          {drive.driveType}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-indigo-400 mt-0.5">{drive.roleTitle}</p>
                    </div>
                  </div>

                  {/* Role Match Score */}
                  <div className="text-right shrink-0">
                    <div
                      className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold ${
                        drive.roleMatchScore >= 75
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : drive.roleMatchScore >= 55
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {drive.roleMatchScore}% Role Fit
                    </div>
                  </div>
                </div>

                {/* Metadata Chips */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1 text-emerald-300 font-semibold">
                    <IndianRupee className="w-3 h-3" />
                    {drive.packageLpa}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-500" />
                    {drive.location} ({drive.workMode})
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-500" />
                    Apply by {drive.deadline}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{drive.description}</p>

                {/* Required Skills Match */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Required Stack Alignment
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {drive.matchedSkills.map(sk => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded text-[11px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-300"
                      >
                        ✓ {sk}
                      </span>
                    ))}
                    {drive.missingSkills.map(sk => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded text-[11px] bg-slate-800 border border-slate-700 text-slate-400"
                      >
                        + {sk}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Eligibility & Selection Rounds */}
                <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-800 space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      {drive.isEligible ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      )}
                      <span className={drive.isEligible ? 'text-emerald-300' : 'text-amber-300'}>
                        {drive.eligibilityReason}
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Layers className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>Rounds: {drive.rounds.join(' → ')}</span>
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                {isApplied ? (
                  <>
                    <div className="text-[11px] text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>
                        Applied on{' '}
                        {applicationRecord
                          ? new Date(applicationRecord.appliedAt).toLocaleDateString()
                          : 'Today'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleWithdraw(drive)}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Withdraw Application</span>
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-[11px] text-slate-400">
                      Min Cutoff: <strong className="text-slate-200">{drive.minPercentage}%</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setApplyModalDrive(drive)}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-500/20 transition-all"
                    >
                      <span>Apply Now</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {filteredDrives.length === 0 && (
        <div className="p-10 rounded-2xl bg-slate-900/60 border border-slate-800 text-center space-y-2">
          <Building2 className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-300">No placement drives match your filter</p>
          <p className="text-xs text-slate-500">
            {viewFilter === 'applied'
              ? 'You have not applied to any companies yet. Browse All Companies to submit your first application.'
              : 'Try clearing your search filter or switching to All Companies.'}
          </p>
        </div>
      )}

      {/* Confirm Apply Modal */}
      {applyModalDrive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="apply-modal-title"
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="apply-modal-title" className="text-base font-bold text-white">
                  Confirm Placement Application
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {applyModalDrive.companyName} • {applyModalDrive.roleTitle} ({applyModalDrive.packageLpa})
                </p>
              </div>
              <Award className="w-5 h-5 text-indigo-400 shrink-0" />
            </div>

            {!applyModalDrive.isEligible && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
                Advisory: {applyModalDrive.eligibilityReason}. You can still submit a provisional application while improving your upcoming IA scores.
              </div>
            )}

            <div>
              <label htmlFor="application-note" className="block text-xs font-medium text-slate-300 mb-1.5">
                Cover Note / Highlighted Project (Optional)
              </label>
              <textarea
                id="application-note"
                rows={3}
                value={resumeNote}
                onChange={e => setResumeNote(e.target.value)}
                placeholder="e.g. Built an AI student analytics project using Python & React; proficient in Data Structures."
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setApplyModalDrive(null);
                  setResumeNote('');
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleConfirmApply(applyModalDrive, resumeNote)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20"
              >
                Submit Application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
