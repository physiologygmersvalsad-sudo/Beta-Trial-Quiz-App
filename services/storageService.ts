import { QuizResult, User, Quiz, Department } from '../types';
import { MOCK_RESULTS_KEY, MOCK_QUIZZES } from '../constants';

export const saveResult = (result: QuizResult) => {
  const existing = getResults();
  const updated = [...existing, result];
  localStorage.setItem(MOCK_RESULTS_KEY, JSON.stringify(updated));
};

export const getResults = (): QuizResult[] => {
  const data = localStorage.getItem(MOCK_RESULTS_KEY);
  return data ? JSON.parse(data) : [];
};

export const getQuizzes = (): Quiz[] => {
  const stored = localStorage.getItem('eduquiz_custom_quizzes');
  const customQuizzes = stored ? JSON.parse(stored) : [];
  return [...MOCK_QUIZZES, ...customQuizzes];
};

export const addQuiz = (quiz: Quiz) => {
  const stored = localStorage.getItem('eduquiz_custom_quizzes');
  const customQuizzes = stored ? JSON.parse(stored) : [];
  customQuizzes.push(quiz);
  localStorage.setItem('eduquiz_custom_quizzes', JSON.stringify(customQuizzes));
};

// Mock Login
export const mockLogin = (email: string, name: string): User => {
  const isAdmin = email.includes('admin');
  return {
    id: btoa(email),
    name,
    email,
    avatar: `https://ui-avatars.com/api/?name=${name.replace(' ', '+')}&background=random`,
    role: isAdmin ? 'ADMIN' : 'STUDENT',
    department: Department.GENERAL // Defaulting for demo
  } as any;
};