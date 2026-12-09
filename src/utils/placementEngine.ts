import {
  CompanyDrive,
  CareerRoleMatch,
  StudentSkill,
  PlacementApplication,
  RankedCompanyDrive,
} from '../types';

export const PLACEMENT_COMPANY_DRIVES: CompanyDrive[] = [
  {
    id: 'drive_tcs_prime',
    companyName: 'TCS Digital & Prime',
    logoInitials: 'TCS',
    brandColor: '#2563eb',
    roleTitle: 'AI/ML Engineer',
    matchedCareerCategory: 'AI/ML Engineer',
    packageLpa: '9.0 - 11.5 LPA',
    location: 'Bengaluru / Hyderabad',
    workMode: 'Hybrid',
    minPercentage: 65,
    requiredSkills: ['Python', 'Machine Learning', 'SQL', 'Data Structures'],
    deadline: '2026-12-28',
    driveType: 'On-Campus',
    description: 'Work with TCS Research & Innovation teams building applied predictive analytics, computer vision, and NLP solutions for enterprise clients.',
    rounds: ['NQT Coding & Aptitude', 'Technical ML Interview', 'Managerial & HR'],
  },
  {
    id: 'drive_bosch_ai',
    companyName: 'Bosch Global Software',
    logoInitials: 'BG',
    brandColor: '#dc2626',
    roleTitle: 'Generative AI Developer',
    matchedCareerCategory: 'Generative AI Developer',
    packageLpa: '10.5 LPA',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    minPercentage: 70,
    requiredSkills: ['Python', 'Generative AI', 'Machine Learning', 'API Integration'],
    deadline: '2027-01-05',
    driveType: 'On-Campus',
    description: 'Design LLM-powered engineering copilots, RAG pipelines, and automated diagnostic agents for automotive & mobility platforms.',
    rounds: ['Online Technical Test', 'System & GenAI Architecture', 'HR Discussion'],
  },
  {
    id: 'drive_infosys_sp',
    companyName: 'Infosys Specialist Programmer',
    logoInitials: 'INF',
    brandColor: '#0284c7',
    roleTitle: 'Full Stack Developer',
    matchedCareerCategory: 'Full Stack Developer',
    packageLpa: '9.5 LPA',
    location: 'Bengaluru / Mysuru / Pune',
    workMode: 'On-Site',
    minPercentage: 60,
    requiredSkills: ['Web Development', 'SQL', 'Data Structures', 'Java'],
    deadline: '2026-12-22',
    driveType: 'Pool Campus',
    description: 'Engineer high-throughput enterprise web applications, microservices, and cloud-native interfaces across global digital transformation units.',
    rounds: ['HackWithInfy Coding Round', 'Full Stack System Design', 'Technical Panel'],
  },
  {
    id: 'drive_accenture_data',
    companyName: 'Accenture Advanced Technology',
    logoInitials: 'ACN',
    brandColor: '#7c3aed',
    roleTitle: 'Data Scientist',
    matchedCareerCategory: 'Data Scientist',
    packageLpa: '8.5 - 11.0 LPA',
    location: 'Bengaluru / Mumbai',
    workMode: 'Hybrid',
    minPercentage: 60,
    requiredSkills: ['Python', 'SQL', 'Machine Learning', 'Data Science'],
    deadline: '2027-01-12',
    driveType: 'On-Campus',
    description: 'Build statistical forecasting models, customer churn pipelines, and scalable analytics solutions on modern cloud data lakes.',
    rounds: ['Cognitive & Technical Assessment', 'Coding & SQL Challenge', 'Final Interview'],
  },
  {
    id: 'drive_zscaler_sec',
    companyName: 'Zscaler Cloud Security',
    logoInitials: 'ZS',
    brandColor: '#0d9488',
    roleTitle: 'Cybersecurity Analyst',
    matchedCareerCategory: 'Cybersecurity Analyst',
    packageLpa: '14.0 LPA',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    minPercentage: 72,
    requiredSkills: ['Computer Networks', 'Operating Systems', 'Python', 'Linux'],
    deadline: '2027-01-18',
    driveType: 'Off-Campus',
    description: 'Analyze zero-trust network traffic, automate threat telemetry detection, and secure cloud edge gateways.',
    rounds: ['Networking & Security Screening', 'Live Packet & Linux Debugging', 'Director Round'],
  },
  {
    id: 'drive_mercedes_sde',
    companyName: 'Mercedes-Benz R&D India',
    logoInitials: 'MBR',
    brandColor: '#475569',
    roleTitle: 'Software Engineer (Core)',
    matchedCareerCategory: 'Software Engineer (Core)',
    packageLpa: '12.5 LPA',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    minPercentage: 70,
    requiredSkills: ['Data Structures', 'Java', 'C++', 'Operating Systems'],
    deadline: '2027-01-10',
    driveType: 'On-Campus',
    description: 'Develop core backend services, real-time telemetry ingestion engines, and connected vehicle software modules.',
    rounds: ['DSA Coding Assessment', 'Core CS & OOPS Round', 'Behavioral Interview'],
  },
  {
    id: 'drive_aws_cloud',
    companyName: 'Deloitte Cloud Engineering',
    logoInitials: 'DLT',
    brandColor: '#16a34a',
    roleTitle: 'Cloud & DevOps Engineer',
    matchedCareerCategory: 'Cloud & DevOps Engineer',
    packageLpa: '8.2 LPA',
    location: 'Bengaluru / Hyderabad',
    workMode: 'Hybrid',
    minPercentage: 60,
    requiredSkills: ['Cloud Computing', 'Linux', 'Docker', 'Computer Networks'],
    deadline: '2027-01-20',
    driveType: 'On-Campus',
    description: 'Provision Infrastructure-as-Code, automate Kubernetes deployment pipelines, and monitor distributed cloud clusters.',
    rounds: ['Aptitude & Cloud Basics', 'DevOps Scenario Round', 'Partner Interview'],
  },
  {
    id: 'drive_mu_sigma',
    companyName: 'Mu Sigma Decision Sciences',
    logoInitials: 'MS',
    brandColor: '#d97706',
    roleTitle: 'Data Analyst / BI Engineer',
    matchedCareerCategory: 'Data Analyst / BI Engineer',
    packageLpa: '7.5 LPA',
    location: 'Bengaluru',
    workMode: 'On-Site',
    minPercentage: 55,
    requiredSkills: ['SQL', 'Python', 'Data Visualization', 'Communication'],
    deadline: '2026-12-30',
    driveType: 'Pool Campus',
    description: 'Translate complex business datasets into executive dashboards, SQL analytical pipelines, and actionable KPI models.',
    rounds: ['MuApt Logical Assessment', 'Case Study & SQL Round', 'Leadership Interaction'],
  },
  {
    id: 'drive_razorpay_fs',
    companyName: 'Razorpay FinTech Labs',
    logoInitials: 'RZP',
    brandColor: '#4f46e5',
    roleTitle: 'Full Stack Developer',
    matchedCareerCategory: 'Full Stack Developer',
    packageLpa: '16.0 LPA',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    minPercentage: 75,
    requiredSkills: ['Web Development', 'Data Structures', 'SQL', 'Python'],
    deadline: '2027-01-25',
    driveType: 'Off-Campus',
    description: 'Build reliable payment checkout experiences, merchant analytics dashboards, and resilient API gateways.',
    rounds: ['Machine Coding Challenge', 'Frontend + Backend Architecture', 'Culture Fit'],
  },
];

/**
 * Ranks placement drives based on student's AI career matches, skills, and predicted academic percentage
 */
export function rankPlacementDrives(
  drives: CompanyDrive[],
  careerMatches: CareerRoleMatch[],
  skills: StudentSkill[],
  predictedPercentage: number
): RankedCompanyDrive[] {
  const careerScoreMap = new Map<string, number>();
  careerMatches.forEach(c => {
    careerScoreMap.set(c.title.toLowerCase(), c.matchScore);
  });

  const userSkillMap = new Map<string, number>();
  skills.forEach(s => {
    userSkillMap.set(s.name.toLowerCase(), s.score);
  });

  const ranked = drives.map(drive => {
    const careerScore = careerScoreMap.get(drive.matchedCareerCategory.toLowerCase()) ?? 55;

    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];
    drive.requiredSkills.forEach(req => {
      const score = userSkillMap.get(req.toLowerCase());
      if (score && score >= 25) {
        matchedSkills.push(req);
      } else {
        missingSkills.push(req);
      }
    });

    const skillMatchPct =
      drive.requiredSkills.length > 0
        ? (matchedSkills.length / drive.requiredSkills.length) * 100
        : 50;

    const roleMatchScore = Math.round(careerScore * 0.65 + skillMatchPct * 0.35);

    const hasNoMarksYet = predictedPercentage === 0;
    const isEligible = hasNoMarksYet || predictedPercentage >= drive.minPercentage;
    const eligibilityReason = hasNoMarksYet
      ? `Cutoff: ${drive.minPercentage}% (Provisional — enter IA marks to confirm)`
      : isEligible
      ? `Eligible (${predictedPercentage}% ≥ ${drive.minPercentage}% cutoff)`
      : `Academic cutoff ${drive.minPercentage}% required (Current: ${predictedPercentage}%)`;

    return {
      ...drive,
      roleMatchScore: Math.max(20, Math.min(99, roleMatchScore)),
      isEligible,
      eligibilityReason,
      matchedSkills,
      missingSkills,
    };
  });

  return ranked.sort((a, b) => b.roleMatchScore - a.roleMatchScore);
}

/**
 * Apply to a company drive (pure state helper)
 */
export function applyToCompanyDrive(
  existingApplications: PlacementApplication[],
  drive: CompanyDrive,
  resumeNote?: string
): PlacementApplication[] {
  if (existingApplications.some(app => app.driveId === drive.id)) {
    return existingApplications;
  }

  const newApplication: PlacementApplication = {
    driveId: drive.id,
    companyName: drive.companyName,
    roleTitle: drive.roleTitle,
    appliedAt: new Date().toISOString(),
    status: 'Applied',
    resumeNote: resumeNote || '',
  };

  return [newApplication, ...existingApplications];
}

/**
 * Withdraw an existing placement application (pure state helper)
 */
export function withdrawCompanyApplication(
  existingApplications: PlacementApplication[],
  driveId: string
): PlacementApplication[] {
  return existingApplications.filter(app => app.driveId !== driveId);
}
