import { Department, Quiz } from './types';

export const MOCK_QUIZZES: Quiz[] = [
  {
    id: 'q1',
    title: 'Nerve-Muscle Physiology',
    description: 'Action potentials, neuromuscular junction, and sliding filament theory.',
    department: Department.NERVE_MUSCLE,
    createdAt: Date.now(),
    questions: [
      {
        id: 'q1_1',
        text: 'Which ion is primarily responsible for the depolarization phase of the neuronal action potential?',
        timeLimitSeconds: 30,
        correctOptionId: 'o1',
        options: [
          { id: 'o1', text: 'Sodium (Na+)' },
          { id: 'o2', text: 'Potassium (K+)' },
          { id: 'o3', text: 'Calcium (Ca2+)' },
          { id: 'o4', text: 'Chloride (Cl-)' }
        ]
      },
      {
        id: 'q1_2',
        text: 'Identify the structure marked in the sarcomere diagram.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Sarcomere.svg/640px-Sarcomere.svg.png',
        timeLimitSeconds: 45,
        correctOptionId: 'o2',
        options: [
          { id: 'o1', text: 'Z-disk' },
          { id: 'o2', text: 'M-line' },
          { id: 'o3', text: 'I-band' },
          { id: 'o4', text: 'Actin filament' }
        ]
      }
    ]
  },
  {
    id: 'q2',
    title: 'Cardiovascular Dynamics',
    description: 'Cardiac cycle, ECG interpretation, and hemodynamics.',
    department: Department.CVS,
    createdAt: Date.now(),
    questions: [
      {
        id: 'q2_1',
        text: 'What does the QRS complex represent in a normal ECG?',
        timeLimitSeconds: 30,
        correctOptionId: 'o3',
        options: [
          { id: 'o1', text: 'Atrial depolarization' },
          { id: 'o2', text: 'Ventricular repolarization' },
          { id: 'o3', text: 'Ventricular depolarization' },
          { id: 'o4', text: 'Atrial repolarization' }
        ]
      },
      {
        id: 'q2_2',
        text: 'During which phase of the cardiac cycle is the mitral valve open?',
        timeLimitSeconds: 40,
        correctOptionId: 'o1',
        options: [
          { id: 'o1', text: 'Ventricular filling' },
          { id: 'o2', text: 'Isovolumetric contraction' },
          { id: 'o3', text: 'Ventricular ejection' },
          { id: 'o4', text: 'Isovolumetric relaxation' }
        ]
      }
    ]
  }
];

export const MOCK_RESULTS_KEY = 'physio_quiz_results';
export const MOCK_USER_KEY = 'physio_user';