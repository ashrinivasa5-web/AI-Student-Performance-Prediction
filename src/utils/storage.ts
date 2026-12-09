import {
  StudentProfile,
  SubjectMarks,
  StudentSkill,
  ChatMessage,
  PlacementApplication,
  BacklogSubject,
  StudentResume,
} from '../types';
import { getDefaultSubjectsForSemester } from './vtuData';

const STORAGE_KEYS = {
  STUDENTS: 'edupredict_students',
  CURRENT_USN: 'edupredict_active_usn',
  IS_ADMIN: 'edupredict_is_admin',
  SUBJECT_PREFIX: 'edupredict_subjects_',
  SKILLS_PREFIX: 'edupredict_skills_',
  INTERESTS_PREFIX: 'edupredict_interests_',
  CHAT_PREFIX: 'edupredict_chat_',
  SAVED_PREDICTIONS: 'edupredict_predictions_',
  APPLICATIONS_PREFIX: 'edupredict_applications_',
  BACKLOGS_PREFIX: 'edupredict_backlogs_',
  RESUME_PREFIX: 'edupredict_resume_',
};

/**
 * Retrieves all registered students. Defaults to empty array (zero registered students).
 */
export function getRegisteredStudents(): StudentProfile[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(STORAGE_KEYS.STUDENTS);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * Saves all students list
 */
export function saveRegisteredStudents(students: StudentProfile[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
}

/**
 * Finds a student by USN (case insensitive)
 */
export function findStudentByUsn(usn: string): StudentProfile | undefined {
  const students = getRegisteredStudents();
  return students.find(s => s.usn.trim().toUpperCase() === usn.trim().toUpperCase());
}

/**
 * Registers a new student. Throws if USN already exists.
 */
export function registerStudent(student: StudentProfile): void {
  const students = getRegisteredStudents();
  const exists = students.some(
    s => s.usn.trim().toUpperCase() === student.usn.trim().toUpperCase()
  );
  if (exists) {
    throw new Error(`Student with USN ${student.usn.toUpperCase()} is already registered.`);
  }

  students.push(student);
  saveRegisteredStudents(students);

  // Initialize their subjects for their selected semester
  const defaultSubjects = getDefaultSubjectsForSemester(student.semester);
  saveStudentSubjects(student.usn, defaultSubjects);

  // Initialize initial default skills
  const defaultSkills: StudentSkill[] = [
    { name: 'Python', category: 'Programming', level: 'Intermediate', score: 50 },
    { name: 'Data Structures', category: 'Core CS', level: 'Intermediate', score: 50 },
    { name: 'SQL', category: 'Data Science', level: 'Beginner', score: 25 },
    { name: 'Web Development', category: 'Web & Cloud', level: 'Beginner', score: 25 },
  ];
  saveStudentSkills(student.usn, defaultSkills);
}

/**
 * Updates an existing student profile
 */
export function updateStudentProfile(updatedProfile: StudentProfile): void {
  const students = getRegisteredStudents();
  const index = students.findIndex(
    s => s.usn.trim().toUpperCase() === updatedProfile.usn.trim().toUpperCase()
  );
  if (index >= 0) {
    students[index] = { ...students[index], ...updatedProfile, updatedAt: new Date().toISOString() };
    saveRegisteredStudents(students);
  }
}

/**
 * Gets currently logged-in student USN
 */
export function getActiveStudentUsn(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEYS.CURRENT_USN);
}

/**
 * Sets currently logged-in student USN
 */
export function setActiveStudentUsn(usn: string | null): void {
  if (typeof window === 'undefined') return;
  if (usn) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USN, usn.toUpperCase());
    localStorage.removeItem(STORAGE_KEYS.IS_ADMIN);
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USN);
  }
}

/**
 * Admin session handling
 */
export function isAdminLoggedIn(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(STORAGE_KEYS.IS_ADMIN) === 'true';
}

export function setAdminLoggedIn(isAdmin: boolean): void {
  if (typeof window === 'undefined') return;
  if (isAdmin) {
    localStorage.setItem(STORAGE_KEYS.IS_ADMIN, 'true');
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USN);
  } else {
    localStorage.removeItem(STORAGE_KEYS.IS_ADMIN);
  }
}

/**
 * Student Subject Marks storage
 */
export function getStudentSubjects(usn: string, defaultSemester = 5): SubjectMarks[] {
  if (typeof window === 'undefined') return getDefaultSubjectsForSemester(defaultSemester);
  const raw = localStorage.getItem(STORAGE_KEYS.SUBJECT_PREFIX + usn.toUpperCase());
  if (!raw) {
    const defaults = getDefaultSubjectsForSemester(defaultSemester);
    saveStudentSubjects(usn, defaults);
    return defaults;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return getDefaultSubjectsForSemester(defaultSemester);
  }
}

export function saveStudentSubjects(usn: string, subjects: SubjectMarks[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.SUBJECT_PREFIX + usn.toUpperCase(), JSON.stringify(subjects));
}

/**
 * Student Skills storage
 */
export function getStudentSkills(usn: string): StudentSkill[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(STORAGE_KEYS.SKILLS_PREFIX + usn.toUpperCase());
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveStudentSkills(usn: string, skills: StudentSkill[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.SKILLS_PREFIX + usn.toUpperCase(), JSON.stringify(skills));
}

/**
 * Student Interests storage
 */
export function getStudentInterests(usn: string): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(STORAGE_KEYS.INTERESTS_PREFIX + usn.toUpperCase()) || 'AI, Machine Learning, Web Development';
}

export function saveStudentInterests(usn: string, interests: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.INTERESTS_PREFIX + usn.toUpperCase(), interests);
}

/**
 * Chat history storage
 */
export function getStudentChatHistory(usn: string): ChatMessage[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(STORAGE_KEYS.CHAT_PREFIX + usn.toUpperCase());
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveStudentChatHistory(usn: string, messages: ChatMessage[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.CHAT_PREFIX + usn.toUpperCase(), JSON.stringify(messages));
}

/**
 * Placement applications storage
 */
export function getStudentApplications(usn: string): PlacementApplication[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(STORAGE_KEYS.APPLICATIONS_PREFIX + usn.toUpperCase());
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveStudentApplications(usn: string, apps: PlacementApplication[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.APPLICATIONS_PREFIX + usn.toUpperCase(), JSON.stringify(apps));
}

/**
 * Backlog / Uncleared subjects storage
 */
export function getStudentBacklogSubjects(usn: string): BacklogSubject[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(STORAGE_KEYS.BACKLOGS_PREFIX + usn.toUpperCase());
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveStudentBacklogSubjects(usn: string, backlogs: BacklogSubject[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.BACKLOGS_PREFIX + usn.toUpperCase(), JSON.stringify(backlogs));
}

/**
 * Interview Resume storage
 */
export function getStudentResume(usn: string): StudentResume | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(STORAGE_KEYS.RESUME_PREFIX + usn.toUpperCase());
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveStudentResume(usn: string, resume: StudentResume): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.RESUME_PREFIX + usn.toUpperCase(), JSON.stringify(resume));
}

/**
 * Clear all data (for testing or reset)
 */
export function clearAllPlatformData(): void {
  if (typeof window === 'undefined') return;
  localStorage.clear();
}
