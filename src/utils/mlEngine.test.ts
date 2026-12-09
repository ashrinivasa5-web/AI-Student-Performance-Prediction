import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSubjectMetrics,
  processAllSubjectMarks,
  predictAcademicPerformance,
  predictCareerRoles,
  generatePersonalizedLearningPath,
} from './mlEngine';
import { SubjectMarks, StudentSkill } from '../types';

test('calculateSubjectMetrics accurately computes average, percentage and trend', () => {
  const subject: SubjectMarks = {
    id: 's1',
    code: 'BCS501',
    name: 'Computer Networks',
    credits: 4,
    maxIaMarks: 30,
    ia1: 24,
    ia2: 21,
    ia3: 27,
    average: 0,
    percentage: 0,
    trend: 'stable',
  };

  const processed = calculateSubjectMetrics(subject);
  // (24 + 21 + 27) / 3 = 24.00
  assert.equal(processed.average, 24);
  // (24 / 30) * 100 = 80.0
  assert.equal(processed.percentage, 80);
  // 27 - 24 = +3 > 1.5 => improving
  assert.equal(processed.trend, 'improving');
});

test('processAllSubjectMarks flags highest and lowest scoring subjects', () => {
  const subjects: SubjectMarks[] = [
    {
      id: 's1',
      code: 'BCS501',
      name: 'Computer Networks',
      credits: 4,
      maxIaMarks: 30,
      ia1: 24,
      ia2: 24,
      ia3: 24,
      average: 24,
      percentage: 80,
      trend: 'stable',
    },
    {
      id: 's2',
      code: 'BCS502',
      name: 'Theory of Computation',
      credits: 4,
      maxIaMarks: 30,
      ia1: 15,
      ia2: 15,
      ia3: 15,
      average: 15,
      percentage: 50,
      trend: 'stable',
    },
    {
      id: 's3',
      code: 'BCS503',
      name: 'Artificial Intelligence',
      credits: 4,
      maxIaMarks: 30,
      ia1: 27,
      ia2: 27,
      ia3: 27,
      average: 27,
      percentage: 90,
      trend: 'stable',
    },
  ];

  const processed = processAllSubjectMarks(subjects);
  const ai = processed.find(s => s.code === 'BCS503');
  const toc = processed.find(s => s.code === 'BCS502');

  assert.equal(ai?.isHighest, true);
  assert.equal(ai?.isLowest, false);
  assert.equal(toc?.isLowest, true);
  assert.equal(toc?.isHighest, false);
});

test('predictAcademicPerformance produces reasonable percentage, SGPA and XAI factors', () => {
  const subjects: SubjectMarks[] = [
    {
      id: 's1',
      code: 'BCS501',
      name: 'Computer Networks',
      credits: 4,
      maxIaMarks: 30,
      ia1: 24,
      ia2: 21,
      ia3: 25,
      average: 23.33,
      percentage: 77.8,
      trend: 'stable',
    },
    {
      id: 's2',
      code: 'BCS502',
      name: 'Theory of Computation',
      credits: 4,
      maxIaMarks: 30,
      ia1: 18,
      ia2: 20,
      ia3: 22,
      average: 20,
      percentage: 66.7,
      trend: 'improving',
    },
    {
      id: 's3',
      code: 'BCS503',
      name: 'Artificial Intelligence',
      credits: 4,
      maxIaMarks: 30,
      ia1: 27,
      ia2: 25,
      ia3: 28,
      average: 26.67,
      percentage: 88.9,
      trend: 'improving',
    },
  ];

  const skills: StudentSkill[] = [
    { name: 'Python', category: 'Programming', level: 'Advanced', score: 75 },
    { name: 'Machine Learning', category: 'AI & ML', level: 'Intermediate', score: 50 },
  ];

  const prediction = predictAcademicPerformance(subjects, skills);

  assert.ok(prediction.predictedPercentage > 70 && prediction.predictedPercentage < 90);
  assert.ok(prediction.predictedSgpa >= 7.5 && prediction.predictedSgpa <= 9.5);
  assert.equal(prediction.performanceCategory, 'Good');
  assert.ok(prediction.xaiImpactFactors.length >= 3);
  assert.ok(prediction.xaiImpactFactors.some(f => f.feature.includes('Artificial Intelligence')));
});

test('predictCareerRoles recommends AI/ML Engineer for high AI & Python skills', () => {
  const subjects: SubjectMarks[] = [
    {
      id: 's3',
      code: 'BCS503',
      name: 'Artificial Intelligence',
      credits: 4,
      maxIaMarks: 30,
      ia1: 28,
      ia2: 27,
      ia3: 29,
      average: 28,
      percentage: 93.3,
      trend: 'improving',
    },
  ];

  const skills: StudentSkill[] = [
    { name: 'Python', category: 'Programming', level: 'Expert', score: 100 },
    { name: 'Machine Learning', category: 'AI & ML', level: 'Advanced', score: 75 },
    { name: 'SQL', category: 'Data Science', level: 'Intermediate', score: 50 },
    { name: 'Data Structures', category: 'Core CS', level: 'Advanced', score: 75 },
  ];

  const careers = predictCareerRoles(subjects, skills, 'Artificial Intelligence and ML');
  assert.ok(careers.length > 0);

  const topCareer = careers[0];
  // Expect AI/ML Engineer or Generative AI Developer to be in the top 2
  const topTwoTitles = [careers[0].title, careers[1].title];
  assert.ok(topTwoTitles.includes('AI/ML Engineer') || topTwoTitles.includes('Generative AI Developer'));
  assert.ok(topCareer.matchScore >= 70);
  assert.ok(topCareer.matchedSkills.some(s => s.toLowerCase().includes('python')));
});

test('generatePersonalizedLearningPath creates 4 structured weeks', () => {
  const path = generatePersonalizedLearningPath('Theory of Computation (BCS502)', ['PyTorch', 'Docker']);
  assert.equal(path.length, 4);
  assert.equal(path[0].week, 1);
  assert.ok(path[0].focusSubject.includes('Theory of Computation'));
  assert.ok(path[0].actionItems.length >= 2);
  assert.ok(path[1].targetSkill.includes('PyTorch'));
});
