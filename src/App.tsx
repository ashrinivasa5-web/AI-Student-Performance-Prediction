import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { StudentAuth } from './components/StudentAuth';
import { DashboardOverview } from './components/DashboardOverview';
import { IAMarksModule } from './components/IAMarksModule';
import { PerformancePrediction } from './components/PerformancePrediction';
import { SkillsAssessmentModule } from './components/SkillsAssessmentModule';
import { CareerPredictionModule } from './components/CareerPredictionModule';
import { PersonalizedLearningPath } from './components/PersonalizedLearningPath';
import { AIAcademicAssistant } from './components/AIAcademicAssistant';
import { AdminDashboard } from './components/AdminDashboard';
import { PlacementPortalModule } from './components/PlacementPortalModule';
import { SubjectRecoveryModule } from './components/SubjectRecoveryModule';
import { ResumeBuilderModule } from './components/ResumeBuilderModule';
import {
  StudentProfile,
  SubjectMarks,
  StudentSkill,
  PredictionResult,
  CareerRoleMatch,
  LearningPathMilestone,
  PlacementApplication,
  BacklogSubject,
  StudentResume,
} from './types';
import {
  getActiveStudentUsn,
  setActiveStudentUsn,
  isAdminLoggedIn,
  setAdminLoggedIn,
  findStudentByUsn,
  updateStudentProfile,
  getStudentSubjects,
  saveStudentSubjects,
  getStudentSkills,
  saveStudentSkills,
  getStudentInterests,
  saveStudentInterests,
  getStudentApplications,
  saveStudentApplications,
  getStudentBacklogSubjects,
  saveStudentBacklogSubjects,
  getStudentResume,
  saveStudentResume,
} from './utils/storage';
import {
  predictAcademicPerformance,
  predictCareerRoles,
  generatePersonalizedLearningPath,
  processAllSubjectMarks,
} from './utils/mlEngine';

export default function App() {
  const [activeStudent, setActiveStudent] = useState<StudentProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [subjects, setSubjects] = useState<SubjectMarks[]>([]);
  const [skills, setSkills] = useState<StudentSkill[]>([]);
  const [interests, setInterests] = useState<string>('');
  const [applications, setApplications] = useState<PlacementApplication[]>([]);
  const [backlogSubjects, setBacklogSubjects] = useState<BacklogSubject[]>([]);
  const [resume, setResume] = useState<StudentResume | null>(null);

  // Initialize session from storage
  useEffect(() => {
    const adminSession = isAdminLoggedIn();
    if (adminSession) {
      setIsAdmin(true);
      return;
    }

    const savedUsn = getActiveStudentUsn();
    if (savedUsn) {
      const student = findStudentByUsn(savedUsn);
      if (student) {
        setActiveStudent(student);
        loadStudentData(student.usn, student.semester);
      } else {
        setActiveStudentUsn(null);
      }
    }
  }, []);

  const loadStudentData = (usn: string, semester: number) => {
    const loadedSubjects = getStudentSubjects(usn, semester);
    const loadedSkills = getStudentSkills(usn);
    const loadedInterests = getStudentInterests(usn);
    const loadedApps = getStudentApplications(usn);
    const loadedBacklogs = getStudentBacklogSubjects(usn);
    const loadedResume = getStudentResume(usn);

    setSubjects(processAllSubjectMarks(loadedSubjects));
    setSkills(loadedSkills);
    setInterests(loadedInterests);
    setApplications(loadedApps);
    setBacklogSubjects(loadedBacklogs);
    setResume(loadedResume);
  };

  // Student login success
  const handleLoginSuccess = (student: StudentProfile) => {
    setActiveStudentUsn(student.usn);
    setActiveStudent(student);
    setIsAdmin(false);
    loadStudentData(student.usn, student.semester);
    setCurrentTab('dashboard');
  };

  // Admin login success
  const handleAdminLogin = () => {
    setAdminLoggedIn(true);
    setIsAdmin(true);
    setActiveStudent(null);
  };

  // Logout
  const handleLogout = () => {
    setActiveStudentUsn(null);
    setAdminLoggedIn(false);
    setActiveStudent(null);
    setIsAdmin(false);
    setResume(null);
    setCurrentTab('dashboard');
  };

  // Toggle Admin Portal
  const handleToggleAdmin = () => {
    if (isAdmin) {
      setIsAdmin(false);
      setAdminLoggedIn(false);
      const savedUsn = getActiveStudentUsn();
      if (savedUsn) {
        const student = findStudentByUsn(savedUsn);
        if (student) setActiveStudent(student);
      }
    } else {
      setIsAdmin(true);
      setAdminLoggedIn(true);
    }
  };

  // Save subject marks updates
  const handleSaveSubjects = (updatedSubjects: SubjectMarks[]) => {
    if (!activeStudent) return;
    const processed = processAllSubjectMarks(updatedSubjects);
    setSubjects(processed);
    saveStudentSubjects(activeStudent.usn, processed);

    // Check if student improved from IA1 to IA3 or scored 25+
    let hasTop = false;
    let hasComeback = false;
    processed.forEach(s => {
      if ((s.ia1 ?? 0) >= 25 || (s.ia2 ?? 0) >= 25 || (s.ia3 ?? 0) >= 25) {
        hasTop = true;
      }
      if (s.ia1 !== null && s.ia3 !== null && s.ia3 > s.ia1) {
        hasComeback = true;
      }
    });

    const currentBadges = new Set(activeStudent.earnedBadges || []);
    if (hasTop) currentBadges.add('badge_top_scorer');
    if (hasComeback) currentBadges.add('badge_comeback');

    const updatedProfile = {
      ...activeStudent,
      earnedBadges: Array.from(currentBadges),
      xpPoints: (activeStudent.xpPoints || 100) + 15,
    };
    setActiveStudent(updatedProfile);
    updateStudentProfile(updatedProfile);
  };

  // Save skills updates
  const handleSaveSkills = (updatedSkills: StudentSkill[]) => {
    if (!activeStudent) return;
    setSkills(updatedSkills);
    saveStudentSkills(activeStudent.usn, updatedSkills);

    const currentBadges = new Set(activeStudent.earnedBadges || []);
    if (updatedSkills.length >= 4) {
      currentBadges.add('badge_streak_3');
    }
    const updatedProfile = {
      ...activeStudent,
      earnedBadges: Array.from(currentBadges),
    };
    setActiveStudent(updatedProfile);
    updateStudentProfile(updatedProfile);
  };

  // Save career interests
  const handleSaveInterests = (updatedInterests: string) => {
    if (!activeStudent) return;
    setInterests(updatedInterests);
    saveStudentInterests(activeStudent.usn, updatedInterests);
  };

  // Earn badge trigger
  const handleEarnBadge = (badgeId: string) => {
    if (!activeStudent) return;
    const currentBadges = new Set(activeStudent.earnedBadges || []);
    currentBadges.add(badgeId);
    const updatedProfile = {
      ...activeStudent,
      earnedBadges: Array.from(currentBadges),
      xpPoints: (activeStudent.xpPoints || 100) + 50,
    };
    setActiveStudent(updatedProfile);
    updateStudentProfile(updatedProfile);
  };

  // Save placement applications
  const handleSaveApplications = (updatedApps: PlacementApplication[]) => {
    if (!activeStudent) return;
    setApplications(updatedApps);
    saveStudentApplications(activeStudent.usn, updatedApps);
  };

  // Save backlog recovery subjects
  const handleSaveBacklogSubjects = (updatedBacklogs: BacklogSubject[]) => {
    if (!activeStudent) return;
    setBacklogSubjects(updatedBacklogs);
    saveStudentBacklogSubjects(activeStudent.usn, updatedBacklogs);
  };

  // Save interview resume
  const handleSaveResume = (updatedResume: StudentResume) => {
    if (!activeStudent) return;
    setResume(updatedResume);
    saveStudentResume(activeStudent.usn, updatedResume);
  };

  // Compute real-time analytics
  const prediction: PredictionResult = predictAcademicPerformance(subjects, skills);
  const careers: CareerRoleMatch[] = predictCareerRoles(subjects, skills, interests);
  const topCareer = careers[0];
  const learningPath: LearningPathMilestone[] = generatePersonalizedLearningPath(
    prediction.weakestSubject,
    topCareer?.missingSkills || ['System Architecture', 'Production Deployment']
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        activeStudent={activeStudent}
        isAdmin={isAdmin}
        onLogout={handleLogout}
        onToggleAdmin={handleToggleAdmin}
      />

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* State 1: Unauthenticated -> Show Registration / Login */}
        {!activeStudent && !isAdmin && (
          <StudentAuth
            onLoginSuccess={handleLoginSuccess}
            onAdminLogin={handleAdminLogin}
          />
        )}

        {/* State 2: Admin Portal */}
        {isAdmin && (
          <AdminDashboard
            onSwitchToStudentView={() => {
              setIsAdmin(false);
              setAdminLoggedIn(false);
            }}
          />
        )}

        {/* State 3: Logged-in Student View */}
        {activeStudent && !isAdmin && (
          <>
            {currentTab === 'dashboard' && (
              <DashboardOverview
                student={activeStudent}
                subjects={subjects}
                skills={skills}
                prediction={prediction}
                topCareer={topCareer}
                onNavigateTab={setCurrentTab}
              />
            )}

            {currentTab === 'ia-marks' && (
              <IAMarksModule
                subjects={subjects}
                onSaveSubjects={handleSaveSubjects}
                semester={activeStudent.semester}
              />
            )}

            {currentTab === 'prediction' && (
              <PerformancePrediction
                prediction={prediction}
                subjects={subjects}
                onNavigateTab={setCurrentTab}
              />
            )}

            {currentTab === 'skills' && (
              <SkillsAssessmentModule
                skills={skills}
                onSaveSkills={handleSaveSkills}
                onEarnBadge={handleEarnBadge}
              />
            )}

            {currentTab === 'careers' && (
              <CareerPredictionModule
                careers={careers}
                skills={skills}
                subjects={subjects}
                interests={interests}
                onSaveInterests={handleSaveInterests}
                onNavigateTab={setCurrentTab}
              />
            )}

            {currentTab === 'placements' && (
              <PlacementPortalModule
                careers={careers}
                skills={skills}
                prediction={prediction}
                applications={applications}
                onSaveApplications={handleSaveApplications}
                onOpenResume={() => setCurrentTab('resume')}
              />
            )}

            {currentTab === 'exam-recovery' && (
              <SubjectRecoveryModule
                subjects={subjects}
                studentScheme={activeStudent.scheme}
                backlogSubjects={backlogSubjects}
                onSaveBacklogSubjects={handleSaveBacklogSubjects}
              />
            )}

            {currentTab === 'learning-path' && (
              <PersonalizedLearningPath
                milestones={learningPath}
                weakestSubject={prediction.weakestSubject}
                targetCareer={topCareer?.title || 'AI/ML Engineer'}
              />
            )}

            {currentTab === 'assistant' && (
              <AIAcademicAssistant
                student={activeStudent}
                prediction={prediction}
                subjects={subjects}
                targetCareer={topCareer?.title || 'AI/ML Engineer'}
              />
            )}
            {currentTab === 'resume' && (
              <ResumeBuilderModule
                student={activeStudent}
                prediction={prediction}
                careers={careers}
                skills={skills}
                resume={resume}
                onSaveResume={handleSaveResume}
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="print:hidden border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>EduPredict AI • Intelligent Student Performance Prediction & AI Career Guidance</span>
          <span>VTU CSE 2022 Scheme Academic Architecture</span>
        </div>
      </footer>
    </div>
  );
}
