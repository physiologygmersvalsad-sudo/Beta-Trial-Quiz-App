import React, { useState, useEffect, useRef } from 'react';
import { Quiz, Question, QuizResult, User } from '../types';
import { Clock, AlertTriangle, EyeOff, CheckCircle2 } from 'lucide-react';
import { saveResult } from '../services/storageService';

interface QuizRunnerProps {
  quiz: Quiz;
  user: User;
  onComplete: (result: QuizResult) => void;
  onExit: () => void;
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({ quiz, user, onComplete, onExit }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(quiz.questions[0].timeLimitSeconds);
  const [answers, setAnswers] = useState<any[]>([]);
  const [isTabActive, setIsTabActive] = useState(true);
  const [showCheatingWarning, setShowCheatingWarning] = useState(false);

  // Anti-cheat: Visibility Change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsTabActive(false);
        setShowCheatingWarning(true);
      } else {
        setIsTabActive(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  const currentQuestion = quiz.questions[currentQuestionIndex];
  
  // Timer Logic
  useEffect(() => {
    setTimeLeft(currentQuestion.timeLimitSeconds);
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleNext(true); // Auto submit on timeout
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionIndex]);

  const handleOptionSelect = (id: string) => {
    setSelectedOptionId(id);
  };

  const handleNext = (auto = false) => {
    const timeTaken = currentQuestion.timeLimitSeconds - (auto ? 0 : timeLeft);
    
    // Record answer
    const newAnswer = {
      questionId: currentQuestion.id,
      optionId: selectedOptionId || 'skipped',
      isCorrect: selectedOptionId === currentQuestion.correctOptionId,
      timeTaken
    };

    const updatedAnswers = [...answers, newAnswer];
    setAnswers(updatedAnswers);
    setSelectedOptionId(null);

    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      finishQuiz(updatedAnswers);
    }
  };

  const finishQuiz = (finalAnswers: any[]) => {
    const score = finalAnswers.filter(a => a.isCorrect).length;
    const result: QuizResult = {
      id: `res_${Date.now()}`,
      quizId: quiz.id,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      department: quiz.department,
      score,
      totalQuestions: quiz.questions.length,
      timestamp: Date.now(),
      answers: finalAnswers
    };
    saveResult(result);
    onComplete(result);
  };

  if (showCheatingWarning) {
    return (
      <div className="fixed inset-0 z-50 bg-red-600/95 flex flex-col items-center justify-center text-white p-8 text-center animate-pulse">
        <AlertTriangle size={64} className="mb-4" />
        <h2 className="text-3xl font-bold mb-2">Warning!</h2>
        <p className="text-xl mb-6">Tab switching is not allowed during the test.</p>
        <button 
          onClick={() => setShowCheatingWarning(false)}
          className="bg-white text-red-600 px-6 py-2 rounded-full font-bold hover:bg-gray-100 transition"
        >
          Return to Test
        </button>
      </div>
    );
  }

  const progress = ((currentQuestionIndex) / quiz.questions.length) * 100;

  return (
    <div className={`max-w-2xl mx-auto ${!isTabActive ? 'blur-xl' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex flex-col">
          <h2 className="text-xl font-bold text-gray-800">{quiz.title}</h2>
          <span className="text-sm text-gray-500">Question {currentQuestionIndex + 1} of {quiz.questions.length}</span>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono font-bold text-lg ${
          timeLeft < 5 ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
        }`}>
          <Clock size={20} />
          {timeLeft}s
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
        <div 
          className="bg-blue-600 h-2 rounded-full transition-all duration-500 ease-out" 
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden no-select">
        {currentQuestion.imageUrl && (
          <div className="w-full h-64 bg-gray-50 border-b border-gray-100 relative">
            <img 
              src={currentQuestion.imageUrl} 
              alt="Question Context" 
              className="w-full h-full object-contain p-2"
            />
          </div>
        )}
        
        <div className="p-6 md:p-8">
          <h3 className="text-xl md:text-2xl font-semibold text-gray-900 mb-8 leading-relaxed">
            {currentQuestion.text}
          </h3>

          <div className="space-y-3">
            {currentQuestion.options.map((option) => (
              <button
                key={option.id}
                onClick={() => handleOptionSelect(option.id)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group ${
                  selectedOptionId === option.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}
              >
                <span className={`font-medium ${selectedOptionId === option.id ? 'text-blue-700' : 'text-gray-700'}`}>
                  {option.text}
                </span>
                {selectedOptionId === option.id && (
                  <CheckCircle2 className="text-blue-500" size={20} />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-between items-center">
          <button 
             onClick={onExit}
             className="text-gray-500 hover:text-gray-700 text-sm font-medium"
          >
            Quit Quiz
          </button>
          <button
            onClick={() => handleNext()}
            disabled={!selectedOptionId}
            className={`px-6 py-3 rounded-lg font-bold text-white transition-all transform ${
              selectedOptionId 
                ? 'bg-blue-600 hover:bg-blue-700 hover:scale-105 shadow-md' 
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            {currentQuestionIndex === quiz.questions.length - 1 ? 'Finish' : 'Next Question'}
          </button>
        </div>
      </div>
    </div>
  );
};