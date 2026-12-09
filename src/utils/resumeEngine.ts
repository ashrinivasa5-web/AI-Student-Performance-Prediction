import {
  StudentProfile,
  PredictionResult,
  CareerRoleMatch,
  StudentSkill,
  StudentResume,
  ResumeAtsAudit,
} from '../types';

export function buildTailoredSummary(
  roleTitle: string,
  branch: string,
  semester: number,
  skills: StudentSkill[],
  sgpa: string
): string {
  const topSkills = skills
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(s => s.name);

  const skillText = topSkills.length > 0 ? topSkills.join(', ') : 'Python, Data Structures, and SQL';
  const cleanSgpa = sgpa ? sgpa.replace(/\(.*?\)/g, '').trim() : '';
  const sgpaSnippet =
    cleanSgpa && cleanSgpa !== '0.00' && cleanSgpa !== 'Pending'
      ? `, Projected SGPA: ${cleanSgpa}/10.0`
      : '';

  return `Motivated ${branch} undergraduate (Semester ${semester}${sgpaSnippet}) aspiring for a ${roleTitle} role. Hands-on experience building modular software and analytical solutions using ${skillText}. Strong problem-solving foundation in core computer science fundamentals, ready to contribute effectively in fast-paced engineering interviews and production teams.`;
}

export function createDefaultResumeFromProfile(
  student: StudentProfile,
  prediction: PredictionResult,
  topCareer: CareerRoleMatch | undefined,
  skills: StudentSkill[]
): StudentResume {
  const targetRole = topCareer?.title || 'Software Engineer';
  const sgpaValue =
    prediction.predictedSgpa > 0 ? prediction.predictedSgpa.toFixed(2) : '8.20 (Projected)';

  return {
    fullName: student.name,
    usn: student.usn,
    email: student.email,
    phone: '+91 98765 43210',
    location: 'Bengaluru, Karnataka',
    linkedinUrl: `linkedin.com/in/${student.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    githubUrl: `github.com/${student.usn.toLowerCase()}`,
    targetRole,
    summary: buildTailoredSummary(targetRole, student.branch, student.semester, skills, sgpaValue),
    college: student.college || 'Visvesvaraya Technological University (VTU) Affiliated Institute',
    branch: student.branch,
    scheme: student.scheme,
    semester: student.semester,
    cgpaOrSgpa: sgpaValue,
    graduationYear: '2026',
    template: 'classic',
    projects: [
      {
        id: 'proj_edupredict',
        title: 'EduPredict AI — Student Performance & Career Guidance Platform',
        techStack: 'React, TypeScript, Node.js, Express, Gemini API, Tailwind CSS',
        description:
          'Engineered an explainable academic analytics engine predicting VTU SGPA and risk using credit-weighted trends, plus role-based career matching and personalized 30-day learning paths.',
        githubUrl: `github.com/${student.usn.toLowerCase()}/edupredict-ai`,
      },
      {
        id: 'proj_core_cs',
        title: 'Algorithmic Data Pipeline & Query Optimizer',
        techStack: skills.slice(0, 3).map(s => s.name).join(', ') || 'Python, SQL, Data Structures',
        description:
          'Designed modular data structures and optimized relational SQL queries to process structured records with reduced lookup latency and automated unit-test validation.',
      },
    ],
    experiences: [
      {
        id: 'exp_intern_1',
        role: `${targetRole} Intern`,
        organization: 'Academic Innovation Lab / Technical Club',
        duration: 'Jun 2025 – Aug 2025',
        highlights:
          'Collaborated in an agile 4-member student engineering team to prototype full-stack analytics dashboards, conduct code reviews, and present live technical demos.',
      },
    ],
    certifications: [
      {
        id: 'cert_1',
        name: 'Python & Data Structures Problem Solving',
        issuer: 'NPTEL / HackerRank',
        year: '2025',
      },
      {
        id: 'cert_2',
        name: 'Applied Machine Learning & SQL Foundations',
        issuer: 'Coursera / VTU Skill Lab',
        year: '2026',
      },
    ],
    softSkills: ['Analytical Problem Solving', 'Technical Documentation', 'Agile Teamwork', 'System Presentation'],
    updatedAt: new Date().toISOString(),
  };
}

export function calculateResumeAtsAudit(
  resume: StudentResume,
  skills: StudentSkill[],
  targetCareer: CareerRoleMatch | undefined
): ResumeAtsAudit {
  const hasContact = Boolean(
    resume.fullName.trim() &&
      resume.email.trim() &&
      resume.phone.trim() &&
      (resume.githubUrl.trim() || resume.linkedinUrl.trim())
  );

  const hasTailoredSummary =
    resume.summary.trim().length >= 80 &&
    resume.summary.toLowerCase().includes(resume.targetRole.toLowerCase().split(' ')[0]);

  const hasAcademic = Boolean(resume.college.trim() && resume.cgpaOrSgpa.trim());

  const requiredForRole = targetCareer?.keySkillsRequired || ['Python', 'Data Structures', 'SQL'];
  const userSkillNames = new Set(skills.map(s => s.name.toLowerCase()));
  const matchedRoleSkills = requiredForRole.filter(r => userSkillNames.has(r.toLowerCase()));
  const hasRoleSkillCoverage = matchedRoleSkills.length >= Math.min(2, requiredForRole.length);

  const hasStrongProjects =
    resume.projects.length >= 2 &&
    resume.projects.every(p => p.title.trim().length > 0 && p.description.trim().length >= 30);

  const hasCredsOrExp = resume.experiences.length >= 1 || resume.certifications.length >= 1;

  const checks = [
    {
      label: 'Complete Contact & Developer Links (GitHub / LinkedIn)',
      passed: hasContact,
      tip: hasContact
        ? 'Recruiters can immediately reach you and inspect your code portfolio.'
        : 'Add phone number, email, and GitHub/LinkedIn links.',
    },
    {
      label: `Summary Tailored for ${resume.targetRole}`,
      passed: hasTailoredSummary,
      tip: hasTailoredSummary
        ? 'Objective clearly aligns with your target interview role.'
        : 'Use "Auto-Tailor Summary" or mention your target role clearly in 80+ characters.',
    },
    {
      label: 'Verified Academic Credentials (VTU USN & Projected SGPA)',
      passed: hasAcademic,
      tip: hasAcademic
        ? 'College, branch, and SGPA are cleanly formatted for campus shortlisting.'
        : 'Ensure college name and SGPA/percentage are populated.',
    },
    {
      label: `Technical Stack Alignment (${matchedRoleSkills.length}/${requiredForRole.length} key skills)`,
      passed: hasRoleSkillCoverage,
      tip: hasRoleSkillCoverage
        ? 'Your skills align well with ATS keywords for this role.'
        : `Add missing role skills (${requiredForRole.filter(r => !userSkillNames.has(r.toLowerCase())).slice(0, 2).join(', ')}) in Skills & Quiz.`,
    },
    {
      label: 'At Least 2 Detailed Technical Projects',
      passed: hasStrongProjects,
      tip: hasStrongProjects
        ? 'Strong project portfolio demonstrating applied engineering impact.'
        : 'Include at least 2 projects with tech stack and measurable impact descriptions.',
    },
    {
      label: 'Experience / Internship or Verified Certifications',
      passed: hasCredsOrExp,
      tip: hasCredsOrExp
        ? 'Includes practical exposure or verified credentials.'
        : 'Add an internship, hackathon, or NPTEL/industry certification.',
    },
  ];

  const passedCount = checks.filter(c => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  let readinessLabel: ResumeAtsAudit['readinessLabel'] = 'Needs Enhancements';
  if (score >= 83) readinessLabel = 'Interview Ready';
  else if (score >= 60) readinessLabel = 'Strong Draft';

  return {
    score,
    readinessLabel,
    checks,
  };
}

export function generateResumePlainText(
  resume: StudentResume,
  skills: StudentSkill[]
): string {
  const lines: string[] = [
    resume.fullName.toUpperCase(),
    `${resume.targetRole} | USN: ${resume.usn}`,
    `${resume.email} | ${resume.phone} | ${resume.location}`,
    `GitHub: ${resume.githubUrl} | LinkedIn: ${resume.linkedinUrl}`,
    '',
    'PROFESSIONAL SUMMARY',
    '------------------------------------------------------------',
    resume.summary,
    '',
    'EDUCATION',
    '------------------------------------------------------------',
    `${resume.college}`,
    `B.E. in ${resume.branch} (${resume.scheme}) | Semester ${resume.semester} | Graduating ${resume.graduationYear}`,
    `SGPA / Academic Score: ${resume.cgpaOrSgpa}`,
    '',
    'TECHNICAL SKILLS',
    '------------------------------------------------------------',
    skills.map(s => `${s.name} (${s.level})`).join(' • ') || 'Python, Data Structures, SQL',
    `Soft Skills: ${resume.softSkills.join(', ')}`,
    '',
    'TECHNICAL PROJECTS',
    '------------------------------------------------------------',
  ];

  resume.projects.forEach(proj => {
    lines.push(`• ${proj.title} [${proj.techStack}]`);
    lines.push(`  ${proj.description}`);
    if (proj.githubUrl) lines.push(`  Repo: ${proj.githubUrl}`);
  });

  if (resume.experiences.length > 0) {
    lines.push('');
    lines.push('INTERNSHIPS & EXPERIENCE');
    lines.push('------------------------------------------------------------');
    resume.experiences.forEach(exp => {
      lines.push(`• ${exp.role} — ${exp.organization} (${exp.duration})`);
      lines.push(`  ${exp.highlights}`);
    });
  }

  if (resume.certifications.length > 0) {
    lines.push('');
    lines.push('CERTIFICATIONS & ACHIEVEMENTS');
    lines.push('------------------------------------------------------------');
    resume.certifications.forEach(cert => {
      lines.push(`• ${cert.name} — ${cert.issuer} (${cert.year})`);
    });
  }

  return lines.join('\n');
}
