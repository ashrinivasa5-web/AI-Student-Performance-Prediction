import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLACEMENT_COMPANY_DRIVES,
  rankPlacementDrives,
  applyToCompanyDrive,
  withdrawCompanyApplication,
} from './placementEngine';
import {
  generateImportantQuestions,
  generatePyqPapers,
  generateModelPaper,
  detectWeakSubjectsForRecovery,
} from './examPrepEngine';
import {
  createDefaultResumeFromProfile,
  calculateResumeAtsAudit,
  generateResumePlainText,
} from './resumeEngine';
import { CareerRoleMatch, StudentSkill, SubjectMarks, StudentProfile, PredictionResult } from '../types';

test('rankPlacementDrives ranks role-aligned drives higher and computes eligibility', () => {
  const careers: CareerRoleMatch[] = [
    {
      id: 'career_aiml',
      title: 'AI/ML Engineer',
      matchScore: 92,
      marketDemand: 'Very High',
      category: 'Artificial Intelligence',
      description: 'AI role',
      keySkillsRequired: ['Python', 'Machine Learning'],
      matchedSkills: ['Python', 'Machine Learning'],
      missingSkills: [],
      academicCorrelation: 'High',
      explanation: 'Strong AI fit',
      readinessLevel: 'Industry Ready',
    },
    {
      id: 'career_cybersecurity',
      title: 'Cybersecurity Analyst',
      matchScore: 40,
      marketDemand: 'Very High',
      category: 'Information Security',
      description: 'Sec role',
      keySkillsRequired: ['Linux'],
      matchedSkills: [],
      missingSkills: ['Linux'],
      academicCorrelation: 'Networks',
      explanation: 'Moderate fit',
      readinessLevel: 'Starting Out',
    },
  ];

  const skills: StudentSkill[] = [
    { name: 'Python', category: 'Programming', level: 'Expert', score: 100 },
    { name: 'Machine Learning', category: 'AI & ML', level: 'Advanced', score: 75 },
    { name: 'SQL', category: 'Data Science', level: 'Intermediate', score: 50 },
    { name: 'Data Structures', category: 'Core CS', level: 'Advanced', score: 75 },
  ];

  const ranked = rankPlacementDrives(PLACEMENT_COMPANY_DRIVES, careers, skills, 68);
  assert.equal(ranked[0].roleTitle, 'AI/ML Engineer');
  assert.equal(ranked[0].isEligible, true);

  const zscaler = ranked.find(d => d.id === 'drive_zscaler_sec');
  assert.ok(zscaler);
  // Zscaler requires 72%, student has 68% -> ineligible
  assert.equal(zscaler.isEligible, false);
});

test('applyToCompanyDrive and withdrawCompanyApplication manage applications cleanly', () => {
  const drive1 = PLACEMENT_COMPANY_DRIVES[0];
  const drive2 = PLACEMENT_COMPANY_DRIVES[2];

  let apps = applyToCompanyDrive([], drive1, 'Interested in ML team');
  assert.equal(apps.length, 1);
  assert.equal(apps[0].driveId, drive1.id);
  assert.equal(apps[0].status, 'Applied');

  // Duplicate apply is idempotent
  apps = applyToCompanyDrive(apps, drive1);
  assert.equal(apps.length, 1);

  apps = applyToCompanyDrive(apps, drive2);
  assert.equal(apps.length, 2);

  // Withdraw drive1
  apps = withdrawCompanyApplication(apps, drive1.id);
  assert.equal(apps.length, 1);
  assert.equal(apps[0].driveId, drive2.id);
});

test('examPrepEngine generates curated and custom Important Questions, PYQs, and 100-mark Model Papers', () => {
  const impQuestions = generateImportantQuestions('Theory of Computation', 'BCS502', '2022 Scheme');
  assert.ok(impQuestions.length >= 4);
  assert.ok(impQuestions.some(q => q.question.includes('Pumping Lemma') || q.question.includes('NFA')));

  const pyqs = generatePyqPapers('Theory of Computation', 'BCS502', '2021 Scheme');
  assert.equal(pyqs.length, 3);
  assert.equal(pyqs[0].schemeYear, '2021 Scheme');
  assert.equal(pyqs[0].subjectCode, 'BCS502');
  assert.ok(pyqs[0].questions.length >= 5);

  // Custom subject fallback
  const customModel = generateModelPaper('Quantum Computing Foundations', '21CS742', '2021 Scheme');
  assert.equal(customModel.totalMarks, 100);
  assert.equal(customModel.modules.length, 5);
  assert.equal(customModel.subjectCode, '21CS742');
  assert.equal(customModel.schemeYear, '2021 Scheme');
  assert.ok(customModel.modules[0].optionA[0].text.includes('Quantum Computing Foundations'));
});

test('detectWeakSubjectsForRecovery identifies subjects below threshold or marked lowest', () => {
  const subjects: SubjectMarks[] = [
    {
      id: 's1',
      code: 'BCS502',
      name: 'Theory of Computation',
      credits: 4,
      maxIaMarks: 30,
      ia1: 15,
      ia2: 16,
      ia3: 17,
      average: 16,
      percentage: 53.3,
      trend: 'improving',
      isLowest: true,
    },
    {
      id: 's2',
      code: 'BCS503',
      name: 'Artificial Intelligence',
      credits: 4,
      maxIaMarks: 30,
      ia1: 27,
      ia2: 28,
      ia3: 29,
      average: 28,
      percentage: 93.3,
      trend: 'improving',
      isHighest: true,
    },
  ];

  const flagged = detectWeakSubjectsForRecovery(subjects, '2022 Scheme');
  assert.equal(flagged.length, 1);
  assert.equal(flagged[0].code, 'BCS502');
});

test('resumeEngine auto-builds profile resume, calculates ATS audit score, and exports plain text', () => {
  const student: StudentProfile = {
    usn: '4XX22CS045',
    name: 'Arun Kumar V',
    email: 'arun@vtu.ac.in',
    passwordHash: 'hash',
    branch: 'Computer Science & Engineering',
    scheme: 'VTU 2022 Scheme',
    semester: 5,
    avatarColor: '#4f46e5',
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
    streakDays: 1,
    xpPoints: 100,
    earnedBadges: [],
  };

  const prediction: PredictionResult = {
    predictedPercentage: 84.5,
    predictedSgpa: 9.4,
    performanceCategory: 'Outstanding',
    riskLevel: 'Low',
    riskProbability: 10,
    improvementProbability: 85,
    trendTrajectory: 'Accelerating',
    confidenceScore: 95,
    bestSubject: 'Artificial Intelligence (90%)',
    weakestSubject: 'Theory of Computation (70%)',
    xaiImpactFactors: [],
  };

  const topCareer: CareerRoleMatch = {
    id: 'career_aiml',
    title: 'AI/ML Engineer',
    matchScore: 88,
    marketDemand: 'Very High',
    category: 'Artificial Intelligence',
    description: 'AI role',
    keySkillsRequired: ['Python', 'Machine Learning', 'SQL'],
    matchedSkills: ['Python', 'Machine Learning', 'SQL'],
    missingSkills: [],
    academicCorrelation: 'High',
    explanation: 'Strong fit',
    readinessLevel: 'Industry Ready',
  };

  const skills: StudentSkill[] = [
    { name: 'Python', category: 'Programming', level: 'Advanced', score: 75 },
    { name: 'Machine Learning', category: 'AI & ML', level: 'Intermediate', score: 50 },
    { name: 'SQL', category: 'Data Science', level: 'Intermediate', score: 50 },
  ];

  const resume = createDefaultResumeFromProfile(student, prediction, topCareer, skills);
  assert.equal(resume.usn, '4XX22CS045');
  assert.equal(resume.targetRole, 'AI/ML Engineer');
  assert.equal(resume.cgpaOrSgpa, '9.40');
  assert.ok(resume.projects.length >= 2);

  const audit = calculateResumeAtsAudit(resume, skills, topCareer);
  assert.equal(audit.score, 100);
  assert.equal(audit.readinessLabel, 'Interview Ready');

  const plainText = generateResumePlainText(resume, skills);
  assert.ok(plainText.includes('ARUN KUMAR V'));
  assert.ok(plainText.includes('4XX22CS045'));
  assert.ok(plainText.includes('AI/ML Engineer'));
});
