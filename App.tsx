import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { QuizRunner } from './components/QuizRunner';
import { Analysis } from './components/Analysis';
import { CreateQuiz } from './components/CreateQuiz';
import { User, Quiz, Department, QuizResult } from './types';
import { MOCK_QUIZZES } from './constants';
import { mockLogin, getQuizzes } from './services/storageService';
import { Play, Clock, LogIn, Award, Activity } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState('dashboard'); // dashboard, quiz, analysis, create
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [lastResult, setLastResult] = useState<QuizResult | null>(null);

  useEffect(() => {
    // Load quizzes from "backend" (local storage + mock)
    setQuizzes(getQuizzes());
  }, [view]); // Refresh when view changes (e.g. after creation)

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const email = formData.get('email') as string;
    const name = formData.get('name') as string;
    if (email && name) {
      setUser(mockLogin(email, name));
    }
  };

  const startQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setView('quiz');
    setLastResult(null);
  };

  const handleQuizComplete = (result: QuizResult) => {
    setLastResult(result);
    setActiveQuiz(null);
    setView('result');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-xl border border-gray-100">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-blue-200">
               <Activity className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Physio EduQuiz Pro</h1>
            <p className="text-gray-500 mt-2">1st Year MBBS Assessment Portal</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Student Name</label>
              <input name="name" type="text" required placeholder="e.g. Rohit Sharma" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gmail Address</label>
              <input name="email" type="email" required placeholder="student@gmail.com" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition" />
            </div>
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all transform hover:scale-[1.02]">
              Start Assessment
            </button>
            <p className="text-xs text-center text-gray-400 mt-4">
              Faculty Login: Use "admin@gmail.com" to access Quiz Builder.
            </p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <Layout 
      user={user} 
      onLogout={() => setUser(null)}
      currentView={view}
      onChangeView={setView}
    >
      {view === 'dashboard' && (
        <div className="space-y-8 animate-fade-in">
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Physiology Systems</h1>
              <p className="text-gray-500">Select a system to practice MCQs</p>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
              <button 
                onClick={() => setSelectedDept('All')}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${selectedDept === 'All' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}
              >
                All
              </button>
              {Object.values(Department).map(d => (
                 <button 
                 key={d}
                 onClick={() => setSelectedDept(d)}
                 className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${selectedDept === d ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}
               >
                 {d}
               </button>
              ))}
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.filter(q => selectedDept === 'All' || q.department === selectedDept).map(quiz => (
              <div key={quiz.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-md uppercase tracking-wide truncate max-w-[70%]">
                    {quiz.department}
                  </span>
                  <div className="flex items-center text-gray-400 text-xs flex-shrink-0">
                    <Clock size={14} className="mr-1" />
                    {quiz.questions.reduce((acc, q) => acc + q.timeLimitSeconds, 0)}s
                  </div>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">{quiz.title}</h3>
                <p className="text-gray-500 text-sm mb-6 flex-1 line-clamp-3">{quiz.description}</p>
                <button 
                  onClick={() => startQuiz(quiz)}
                  className="w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-black text-white py-3 rounded-xl font-medium transition-colors"
                >
                  <Play size={18} fill="currentColor" />
                  Start Quiz
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'quiz' && activeQuiz && (
        <QuizRunner 
          quiz={activeQuiz} 
          user={user}
          onComplete={handleQuizComplete}
          onExit={() => setView('dashboard')}
        />
      )}

      {view === 'result' && lastResult && (
        <div className="max-w-xl mx-auto text-center space-y-8 animate-fade-in-up">
           <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
             <div className="w-24 h-24 bg-yellow-100 rounded-full mx-auto flex items-center justify-center mb-6">
               <Award className="w-12 h-12 text-yellow-600" />
             </div>
             <h2 className="text-3xl font-bold text-gray-900 mb-2">Quiz Completed!</h2>
             <p className="text-gray-500 mb-8">You scored</p>
             
             <div className="text-6xl font-black text-blue-600 mb-8">
               {Math.round((lastResult.score / lastResult.totalQuestions) * 100)}%
             </div>

             <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-gray-50 p-4 rounded-xl">
                  <div className="text-gray-500 text-sm">Correct</div>
                  <div className="text-2xl font-bold text-emerald-600">{lastResult.score}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl">
                  <div className="text-gray-500 text-sm">Total</div>
                  <div className="text-2xl font-bold text-gray-800">{lastResult.totalQuestions}</div>
                </div>
             </div>

             <button 
               onClick={() => setView('dashboard')}
               className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition"
             >
               Back to Dashboard
             </button>
           </div>
        </div>
      )}

      {view === 'analysis' && <Analysis />}
      {view === 'create' && <CreateQuiz onCreated={() => setView('dashboard')} />}

    </Layout>
  );
};

export default App;