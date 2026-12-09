export interface StudentProfile {
  usn: string;
  name: string;
  email: string;
  passwordHash: string;
  branch: string;
  scheme: string; // e.g., 'VTU 2022'
  semester: number; // 1 - 8
  college?: string;
  avatarColor: string;
  createdAt: string;
  updatedAt: string;
  streakDays: number;
  xpPoints: number;
  earnedBadges: string[];
}

export interface SubjectMarks {
  id: string;
  code: string;
  name: string;
  credits: number;
  maxIaMarks: number; // default 30
  ia1: number | null;
  ia2: number | null;
  ia3: number | null;
  average: number;
  percentage: number;
  trend: 'improving' | 'declining' | 'stable' | 'insufficient_data';
  isLowest?: boolean;
  isHighest?: boolean;
}

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface StudentSkill {
  name: string;
  category: 'Programming' | 'AI & ML' | 'Data Science' | 'Web & Cloud' | 'Core CS' | 'Soft Skills';
  level: SkillLevel;
  score: number; // 25, 50, 75, 100
}

export interface CareerRoleMatch {
  id: string;
  title: string;
  matchScore: number; // 0 - 100%
  marketDemand: 'Very High' | 'High' | 'Moderate';
  category: string;
  description: string;
  keySkillsRequired: string[];
  matchedSkills: string[];
  missingSkills: string[];
  academicCorrelation: string;
  explanation: string;
  readinessLevel: 'Industry Ready' | 'Near Ready' | 'Needs Preparation' | 'Starting Out';
}

export interface PredictionResult {
  predictedPercentage: number;
  predictedSgpa: number;
  performanceCategory: 'Outstanding' | 'Good' | 'Average' | 'At Risk';
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  riskProbability: number; // 0 - 100%
  improvementProbability: number; // 0 - 100%
  trendTrajectory: 'Accelerating' | 'Steady Progress' | 'Plateaued' | 'Decline Warning';
  confidenceScore: number;
  bestSubject: string;
  weakestSubject: string;
  xaiImpactFactors: {
    feature: string;
    impact: number; // positive or negative percentage contribution
    type: 'positive' | 'negative';
    description: string;
  }[];
}

export interface LearningPathMilestone {
  week: number;
  theme: string;
  focusSubject: string;
  targetSkill: string;
  keyTopics: string[];
  actionItems: string[];
  recommendedResources: {
    title: string;
    type: 'Video' | 'Doc' | 'Practice' | 'Project';
    url?: string;
  }[];
  checkpointQuiz: string;
}

export interface QuizQuestion {
  id: number;
  category: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  skillMapped: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  color: string;
}

export interface CompanyDrive {
  id: string;
  companyName: string;
  logoInitials: string;
  brandColor: string;
  roleTitle: string;
  matchedCareerCategory: string;
  packageLpa: string;
  location: string;
  workMode: 'On-Site' | 'Hybrid' | 'Remote';
  minPercentage: number;
  requiredSkills: string[];
  deadline: string;
  driveType: 'On-Campus' | 'Pool Campus' | 'Off-Campus';
  description: string;
  rounds: string[];
}

export interface PlacementApplication {
  driveId: string;
  companyName: string;
  roleTitle: string;
  appliedAt: string;
  status: 'Applied' | 'Under Review';
  resumeNote?: string;
}

export interface RankedCompanyDrive extends CompanyDrive {
  roleMatchScore: number;
  isEligible: boolean;
  eligibilityReason: string;
  matchedSkills: string[];
  missingSkills: string[];
}

export interface BacklogSubject {
  id: string;
  name: string;
  code: string;
  schemeYear: string;
  semester?: number;
  status: 'Uncleared' | 'Cleared';
  createdAt: string;
  source: 'custom' | 'ia_flagged';
}

export interface ImportantQuestion {
  id: string;
  module: string;
  question: string;
  marks: number;
  frequency: 'Repeated 4+ Times' | 'High Weightage' | 'Must Prepare';
  keyConcepts: string[];
  answerHint: string;
}

export interface PyqQuestionItem {
  qNo: string;
  module: string;
  text: string;
  marks: number;
}

export interface PyqPaper {
  id: string;
  session: string;
  schemeYear: string;
  subjectCode: string;
  questions: PyqQuestionItem[];
}

export interface ModelPaperModule {
  moduleNo: number;
  title: string;
  optionA: { qNo: string; text: string; marks: number }[];
  optionB: { qNo: string; text: string; marks: number }[];
}

export interface ModelPaper {
  id: string;
  title: string;
  subjectName: string;
  subjectCode: string;
  schemeYear: string;
  totalMarks: number;
  duration: string;
  instructions: string[];
  modules: ModelPaperModule[];
}

export interface ResumeProject {
  id: string;
  title: string;
  techStack: string;
  description: string;
  githubUrl?: string;
}

export interface ResumeExperience {
  id: string;
  role: string;
  organization: string;
  duration: string;
  highlights: string;
}

export interface ResumeCertification {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface StudentResume {
  fullName: string;
  usn: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl: string;
  githubUrl: string;
  targetRole: string;
  summary: string;
  college: string;
  branch: string;
  scheme: string;
  semester: number;
  cgpaOrSgpa: string;
  graduationYear: string;
  template: 'classic' | 'modern';
  projects: ResumeProject[];
  experiences: ResumeExperience[];
  certifications: ResumeCertification[];
  softSkills: string[];
  updatedAt: string;
}

export interface ResumeAtsAudit {
  score: number;
  readinessLabel: 'Interview Ready' | 'Strong Draft' | 'Needs Enhancements';
  checks: {
    label: string;
    passed: boolean;
    tip: string;
  }[];
}


