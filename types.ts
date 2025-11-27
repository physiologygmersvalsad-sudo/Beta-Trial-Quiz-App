export enum UserRole {
  STUDENT = 'STUDENT',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  department?: string;
}

export interface Option {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  text: string;
  imageUrl?: string;
  options: Option[];
  correctOptionId: string;
  timeLimitSeconds: number;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  department: string;
  questions: Question[];
  createdAt: number;
}

export interface QuizResult {
  id: string;
  quizId: string;
  userId: string;
  userName: string;
  userEmail: string;
  department: string;
  score: number;
  totalQuestions: number;
  timestamp: number;
  answers: { questionId: string; optionId: string; isCorrect: boolean; timeTaken: number }[];
}

export enum Department {
  GENERAL = 'General Physiology',
  HEMATOLOGY = 'Hematology',
  NERVE_MUSCLE = 'Nerve-Muscle',
  CVS = 'Cardiovascular',
  RESPIRATORY = 'Respiratory',
  RENAL = 'Renal',
  NEURO = 'Neurophysiology',
  ENDO = 'Endocrinology'
}