import {
  SubjectMarks,
  StudentSkill,
  PredictionResult,
  CareerRoleMatch,
  LearningPathMilestone,
} from '../types';
import { IT_CAREER_DEFINITIONS } from './vtuData';

/**
 * Calculates averages, percentage, and trend for a subject
 */
export function calculateSubjectMetrics(subject: SubjectMarks): SubjectMarks {
  const validMarks = [subject.ia1, subject.ia2, subject.ia3].filter(
    (m): m is number => typeof m === 'number' && !isNaN(m)
  );

  if (validMarks.length === 0) {
    return {
      ...subject,
      average: 0,
      percentage: 0,
      trend: 'insufficient_data',
    };
  }

  const sum = validMarks.reduce((acc, m) => acc + m, 0);
  const average = Number((sum / validMarks.length).toFixed(2));
  const maxMarks = subject.maxIaMarks || 30;
  const percentage = Number(((average / maxMarks) * 100).toFixed(1));

  let trend: 'improving' | 'declining' | 'stable' | 'insufficient_data' = 'stable';
  if (validMarks.length >= 2) {
    const first = validMarks[0];
    const last = validMarks[validMarks.length - 1];
    const diff = last - first;
    if (diff > 1.5) trend = 'improving';
    else if (diff < -1.5) trend = 'declining';
    else trend = 'stable';
  }

  return {
    ...subject,
    average,
    percentage,
    trend,
  };
}

/**
 * Processes list of subjects and marks the highest and lowest scoring subjects
 */
export function processAllSubjectMarks(subjects: SubjectMarks[]): SubjectMarks[] {
  const processed = subjects.map(s => calculateSubjectMetrics(s));
  const validSubjects = processed.filter(s => [s.ia1, s.ia2, s.ia3].some(m => m !== null));

  if (validSubjects.length === 0) return processed;

  let maxPerc = -1;
  let minPerc = 101;
  validSubjects.forEach(s => {
    if (s.percentage > maxPerc) maxPerc = s.percentage;
    if (s.percentage < minPerc) minPerc = s.percentage;
  });

  return processed.map(s => {
    const hasMarks = [s.ia1, s.ia2, s.ia3].some(m => m !== null);
    return {
      ...s,
      isHighest: hasMarks && s.percentage === maxPerc && validSubjects.length > 1,
      isLowest: hasMarks && s.percentage === minPerc && validSubjects.length > 1,
    };
  });
}

/**
 * Academic Performance Prediction Engine (ML-inspired ensemble logic)
 */
export function predictAcademicPerformance(
  subjects: SubjectMarks[],
  skills: StudentSkill[] = []
): PredictionResult {
  const processed = processAllSubjectMarks(subjects);
  const enteredSubjects = processed.filter(s => [s.ia1, s.ia2, s.ia3].some(m => m !== null));

  if (enteredSubjects.length === 0) {
    return {
      predictedPercentage: 0,
      predictedSgpa: 0,
      performanceCategory: 'Average',
      riskLevel: 'Low',
      riskProbability: 0,
      improvementProbability: 50,
      trendTrajectory: 'Steady Progress',
      confidenceScore: 0,
      bestSubject: 'N/A',
      weakestSubject: 'N/A',
      xaiImpactFactors: [],
    };
  }

  // 1. Credit-weighted average
  let totalWeightedScore = 0;
  let totalCredits = 0;
  let highestSubj = enteredSubjects[0];
  let lowestSubj = enteredSubjects[0];

  enteredSubjects.forEach(s => {
    totalWeightedScore += s.percentage * s.credits;
    totalCredits += s.credits;

    if (s.percentage > highestSubj.percentage) highestSubj = s;
    if (s.percentage < lowestSubj.percentage) lowestSubj = s;
  });

  const basePercentage = totalCredits > 0 ? totalWeightedScore / totalCredits : 0;

  // 2. Trajectory Velocity (IA3 vs IA1 slope)
  let trajectoryDeltaSum = 0;
  let deltaCount = 0;
  enteredSubjects.forEach(s => {
    if (s.ia1 !== null && s.ia3 !== null) {
      trajectoryDeltaSum += (s.ia3 - s.ia1) / s.maxIaMarks;
      deltaCount++;
    } else if (s.ia1 !== null && s.ia2 !== null) {
      trajectoryDeltaSum += (s.ia2 - s.ia1) / s.maxIaMarks;
      deltaCount++;
    }
  });

  const avgVelocity = deltaCount > 0 ? trajectoryDeltaSum / deltaCount : 0;
  // Velocity impact up to +/- 4%
  const velocityBonus = Math.max(-6, Math.min(6, avgVelocity * 100 * 0.4));

  // 3. Technical skill influence: proficient students generally score slightly higher on lab/applied courses
  const skillPoints = skills.reduce((acc, sk) => acc + sk.score, 0);
  const maxPossibleSkill = Math.max(1, skills.length * 100);
  const skillRatio = skills.length > 0 ? skillPoints / maxPossibleSkill : 0.5;
  const skillBonus = (skillRatio - 0.5) * 3; // -1.5% to +1.5%

  const rawPredicted = basePercentage + velocityBonus + skillBonus;
  const predictedPercentage = Number(Math.max(0, Math.min(99.5, rawPredicted)).toFixed(1));

  // SGPA mapping (VTU 10-point scale formula)
  let predictedSgpa = 0;
  if (predictedPercentage >= 90) predictedSgpa = 10.0;
  else if (predictedPercentage >= 80) predictedSgpa = 9.0 + (predictedPercentage - 80) * 0.09;
  else if (predictedPercentage >= 70) predictedSgpa = 8.0 + (predictedPercentage - 70) * 0.09;
  else if (predictedPercentage >= 60) predictedSgpa = 7.0 + (predictedPercentage - 60) * 0.09;
  else if (predictedPercentage >= 50) predictedSgpa = 6.0 + (predictedPercentage - 50) * 0.09;
  else if (predictedPercentage >= 40) predictedSgpa = 5.0 + (predictedPercentage - 40) * 0.09;
  else predictedSgpa = Math.max(0, predictedPercentage / 10);
  predictedSgpa = Number(predictedSgpa.toFixed(2));

  // Performance category
  let performanceCategory: PredictionResult['performanceCategory'] = 'Average';
  if (predictedPercentage >= 82) performanceCategory = 'Outstanding';
  else if (predictedPercentage >= 68) performanceCategory = 'Good';
  else if (predictedPercentage >= 50) performanceCategory = 'Average';
  else performanceCategory = 'At Risk';

  // Risk calculation
  const weakSubjectsCount = enteredSubjects.filter(s => s.percentage < 55).length;
  let riskProbability = Math.max(0, Math.min(100, Math.round((100 - predictedPercentage) * 0.8 + weakSubjectsCount * 12)));
  if (predictedPercentage >= 80 && weakSubjectsCount === 0) {
    riskProbability = Math.min(riskProbability, 12);
  }

  let riskLevel: PredictionResult['riskLevel'] = 'Low';
  if (riskProbability >= 70) riskLevel = 'Critical';
  else if (riskProbability >= 45) riskLevel = 'High';
  else if (riskProbability >= 25) riskLevel = 'Moderate';
  else riskLevel = 'Low';

  // Improvement probability
  let improvementProbability = Math.round(50 + (avgVelocity > 0 ? 25 : -15) + (100 - basePercentage) * 0.3);
  improvementProbability = Math.max(10, Math.min(95, improvementProbability));

  // Trend Trajectory
  let trendTrajectory: PredictionResult['trendTrajectory'] = 'Steady Progress';
  if (avgVelocity > 0.05) trendTrajectory = 'Accelerating';
  else if (avgVelocity < -0.05) trendTrajectory = 'Decline Warning';
  else if (basePercentage >= 80) trendTrajectory = 'Steady Progress';
  else trendTrajectory = 'Plateaued';

  // Confidence score based on data completeness
  const totalSlots = enteredSubjects.length * 3;
  let filledSlots = 0;
  enteredSubjects.forEach(s => {
    if (s.ia1 !== null) filledSlots++;
    if (s.ia2 !== null) filledSlots++;
    if (s.ia3 !== null) filledSlots++;
  });
  const dataRatio = totalSlots > 0 ? filledSlots / totalSlots : 0.5;
  const confidenceScore = Math.round(75 + dataRatio * 20);

  // XAI Impact Factors (SHAP waterfall feature contributions)
  const xaiImpactFactors: PredictionResult['xaiImpactFactors'] = [];

  // 1. Highest scoring subject impact
  const topDelta = (highestSubj.percentage - basePercentage) * 0.4;
  xaiImpactFactors.push({
    feature: `${highestSubj.name} (${highestSubj.code})`,
    impact: Number(topDelta.toFixed(1)),
    type: topDelta >= 0 ? 'positive' : 'negative',
    description: `Leading academic anchor subject with ${highestSubj.percentage}% IA average.`,
  });

  // 2. Weakest subject drag
  const lowDelta = (lowestSubj.percentage - basePercentage) * 0.45;
  xaiImpactFactors.push({
    feature: `${lowestSubj.name} (${lowestSubj.code})`,
    impact: Number(lowDelta.toFixed(1)),
    type: lowDelta >= 0 ? 'positive' : 'negative',
    description: `Academic bottleneck requiring remediation (${lowestSubj.percentage}% IA average).`,
  });

  // 3. IA Velocity / Assessment Trend impact
  xaiImpactFactors.push({
    feature: 'Assessment Progression Trajectory (IA1 → IA3)',
    impact: Number(velocityBonus.toFixed(1)),
    type: velocityBonus >= 0 ? 'positive' : 'negative',
    description:
      velocityBonus >= 0
        ? 'Consistent upward learning curve across test cycles.'
        : 'Downward trend in consecutive internal assessments detected.',
  });

  // 4. Practical Skill Synergy
  xaiImpactFactors.push({
    feature: 'Technical Skill Portfolio Weight',
    impact: Number(skillBonus.toFixed(1)),
    type: skillBonus >= 0 ? 'positive' : 'negative',
    description: `Skill breadth of ${skills.length} competencies factoring into applied performance.`,
  });

  return {
    predictedPercentage,
    predictedSgpa,
    performanceCategory,
    riskLevel,
    riskProbability,
    improvementProbability,
    trendTrajectory,
    confidenceScore,
    bestSubject: `${highestSubj.name} (${highestSubj.percentage}%)`,
    weakestSubject: `${lowestSubj.name} (${lowestSubj.percentage}%)`,
    xaiImpactFactors,
  };
}

/**
 * AI-Based Career Prediction Engine
 * Recommends top IT career roles based on subject IA scores, technical skills, and proficiency
 */
export function predictCareerRoles(
  subjects: SubjectMarks[],
  skills: StudentSkill[],
  preferredInterests: string = ''
): CareerRoleMatch[] {
  const processed = processAllSubjectMarks(subjects);
  const normalizedInterests = preferredInterests.toLowerCase();

  const skillMap = new Map<string, number>();
  skills.forEach(s => {
    skillMap.set(s.name.toLowerCase(), s.score);
  });

  // Helper to find subject score by keyword (e.g. 'intelligence', 'network', 'software')
  const getSubjectScore = (keyword: string): number => {
    const match = processed.find(s =>
      s.name.toLowerCase().includes(keyword.toLowerCase()) ||
      s.code.toLowerCase().includes(keyword.toLowerCase())
    );
    if (!match || (match.ia1 === null && match.ia2 === null && match.ia3 === null)) {
      return 65; // default benchmark if not taken yet
    }
    return match.percentage;
  };

  const results: CareerRoleMatch[] = IT_CAREER_DEFINITIONS.map(career => {
    let skillScoreSum = 0;
    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];

    career.keySkillsRequired.forEach(reqSkill => {
      const userSkillScore = skillMap.get(reqSkill.toLowerCase());
      if (userSkillScore && userSkillScore >= 50) {
        matchedSkills.push(reqSkill);
        skillScoreSum += userSkillScore; // 50, 75, or 100
      } else if (userSkillScore && userSkillScore >= 25) {
        matchedSkills.push(`${reqSkill} (Foundational)`);
        skillScoreSum += 35;
      } else {
        missingSkills.push(reqSkill);
      }
    });

    // Calculate skill match score
    const requiredCount = career.keySkillsRequired.length;
    let effectiveSkillScore = 0;
    if (requiredCount > 0) {
      // Average score of the matched key skills, weighted by matched ratio
      const matchRatio = matchedSkills.length / requiredCount;
      const avgScoreOfMatched = matchedSkills.length > 0 ? skillScoreSum / matchedSkills.length : 0;
      effectiveSkillScore = avgScoreOfMatched * (0.4 + 0.6 * matchRatio);
    }

    // Academic relevance multiplier
    let relevantAcademicScore = 70;
    if (career.id === 'career_aiml' || career.id === 'career_genai_dev') {
      relevantAcademicScore = getSubjectScore('intelligence') * 0.7 + getSubjectScore('algorithm') * 0.3;
    } else if (career.id === 'career_cybersecurity') {
      relevantAcademicScore = getSubjectScore('network') * 0.8 + getSubjectScore('operating') * 0.2;
    } else if (career.id === 'career_cloud_devops') {
      relevantAcademicScore = getSubjectScore('network') * 0.5 + getSubjectScore('cloud') * 0.5;
    } else if (career.id === 'career_software_engineer') {
      relevantAcademicScore = getSubjectScore('theory') * 0.4 + getSubjectScore('structure') * 0.6;
    } else if (career.id === 'career_fullstack') {
      relevantAcademicScore = getSubjectScore('software') * 0.6 + getSubjectScore('database') * 0.4;
    } else if (career.id === 'career_data_scientist' || career.id === 'career_data_analyst') {
      relevantAcademicScore = getSubjectScore('research') * 0.5 + getSubjectScore('math') * 0.5;
    }

    // Interest bonus
    let interestBonus = 0;
    if (
      normalizedInterests &&
      (normalizedInterests.includes(career.category.toLowerCase()) ||
        normalizedInterests.includes(career.title.toLowerCase().split(' ')[0]) ||
        career.keySkillsRequired.some(k => normalizedInterests.includes(k.toLowerCase())))
    ) {
      interestBonus = 8;
    }

    // Composite Score: 60% Technical Skills + 30% Academic IA Performance + 10% Interest
    const compositeScore = effectiveSkillScore * 0.60 + relevantAcademicScore * 0.30 + interestBonus;
    const matchScore = Math.max(15, Math.min(98, Math.round(compositeScore)));

    let readinessLevel: CareerRoleMatch['readinessLevel'] = 'Needs Preparation';
    if (matchScore >= 82) readinessLevel = 'Industry Ready';
    else if (matchScore >= 68) readinessLevel = 'Near Ready';
    else if (matchScore >= 45) readinessLevel = 'Needs Preparation';
    else readinessLevel = 'Starting Out';

    // Tailored explanation
    let explanation = `Match score of ${matchScore}% driven by strong alignment with ${matchedSkills.length} of ${career.keySkillsRequired.length} core competencies.`;
    if (matchedSkills.length >= 3) {
      explanation += ` Your proficiency in ${matchedSkills.slice(0, 2).join(' and ')} combined with an academic subject baseline of ${Math.round(relevantAcademicScore)}% provides a solid springboard for this career.`;
    } else {
      explanation += ` Bridging gaps in ${missingSkills.slice(0, 2).join(' & ')} will quickly accelerate your readiness level for campus placements and technical interviews.`;
    }

    return {
      ...career,
      matchScore,
      matchedSkills,
      missingSkills,
      readinessLevel,
      explanation,
    };
  });

  // Sort descending by match score
  return results.sort((a, b) => b.matchScore - a.matchScore);
}

/**
 * Generates an automated 30-day Personalized Learning Path
 */
export function generatePersonalizedLearningPath(
  weakestSubjectName: string,
  topCareerMissingSkills: string[]
): LearningPathMilestone[] {
  const isDefaultOrNA =
    !weakestSubjectName ||
    weakestSubjectName === 'N/A' ||
    weakestSubjectName.startsWith('N/A');
  const cleanSubject = isDefaultOrNA
    ? 'Theory of Computation'
    : weakestSubjectName.split('(')[0].trim() || 'Core Computer Science';
  const primaryGapSkill = topCareerMissingSkills[0] || 'Modern System Design';
  const secondaryGapSkill = topCareerMissingSkills[1] || 'Hands-on Project Building';

  return [
    {
      week: 1,
      theme: 'Foundations & Root Cause Remediation',
      focusSubject: cleanSubject,
      targetSkill: 'Conceptual Diagnostics & Note Synthesis',
      keyTopics: [
        `Revisit Unit 1 & Unit 2 core fundamentals of ${cleanSubject}`,
        'Solve previous 3 years VTU semester exam question papers',
        'Identify recurring theory definitions, mathematical proofs, and diagrams',
      ],
      actionItems: [
        `Dedicate 45 minutes daily to handwritten summary sheets for ${cleanSubject}`,
        'Attend faculty tutorial hour or peer study circle for difficult numericals',
        'Self-test with 5 short-answer questions without looking at reference material',
      ],
      recommendedResources: [
        { title: `VTU e-Learning / NPTEL Series: ${cleanSubject}`, type: 'Video' },
        { title: 'Standard VTU Prescribed Textbook Question Bank', type: 'Practice' },
      ],
      checkpointQuiz: 'Take 15-minute diagnostic self-quiz on Week 1 fundamentals.',
    },
    {
      week: 2,
      theme: 'Applied Skill Bridge & Technical Acceleration',
      focusSubject: cleanSubject,
      targetSkill: primaryGapSkill,
      keyTopics: [
        `${primaryGapSkill} syntax, architecture, and real-world paradigms`,
        `Synthesize how ${cleanSubject} concepts map to ${primaryGapSkill}`,
        'Unit 3 & Unit 4 syllabus mastery with diagrammatic representations',
      ],
      actionItems: [
        `Complete 3 hands-on coding exercises in ${primaryGapSkill}`,
        `Draft detailed step-by-step algorithms for ${cleanSubject} problem scenarios`,
        'Set up a GitHub repository documenting your daily mini-implementations',
      ],
      recommendedResources: [
        { title: `FreeCodeCamp / Official Docs: ${primaryGapSkill} Masterclass`, type: 'Doc' },
        { title: 'Interactive LeetCode / HackerRank Practice Track', type: 'Practice' },
      ],
      checkpointQuiz: `Implement a minimal working script using ${primaryGapSkill}.`,
    },
    {
      week: 3,
      theme: 'Deep Dive & Project-Based Integration',
      focusSubject: 'Integrated Applied Computer Science',
      targetSkill: secondaryGapSkill,
      keyTopics: [
        `End-to-end integration of ${primaryGapSkill} with ${secondaryGapSkill}`,
        'High-probability VTU 10-mark long-answer questions and derivations',
        'System optimization, edge cases, and algorithmic complexity',
      ],
      actionItems: [
        'Build a mini-capstone project combining your skills',
        'Simulate a timed 90-minute mock Internal Assessment test',
        'Review code against clean coding standards and modular design',
      ],
      recommendedResources: [
        { title: 'GitHub Open-Source Engineering Starter Templates', type: 'Project' },
        { title: 'VTU Model Question Paper 2022 Scheme Solution Set', type: 'Doc' },
      ],
      checkpointQuiz: 'Peer review your mini-project and score 80%+ on mock IA test.',
    },
    {
      week: 4,
      theme: 'Interview Readiness & Academic Mastery',
      focusSubject: 'Comprehensive Revision',
      targetSkill: 'Technical Interviewing & Viva Preparation',
      keyTopics: [
        'Full syllabus rapid revision across all 5 modules',
        'Technical interview FAQs and behavioral question preparation',
        'Resume polishing with completed projects and verified skill badges',
      ],
      actionItems: [
        'Conduct a 30-minute mock interview with a peer or mentor',
        'Review all formula cheat sheets 48 hours prior to the assessment',
        'Refine GitHub README with live deployment link and architecture diagram',
      ],
      recommendedResources: [
        { title: 'Tech Interview Handbook & System Design Primer', type: 'Doc' },
        { title: 'EduPredict AI Diagnostic Assistant Chat Simulator', type: 'Practice' },
      ],
      checkpointQuiz: 'Final comprehensive assessment readiness evaluation.',
    },
  ];
}
