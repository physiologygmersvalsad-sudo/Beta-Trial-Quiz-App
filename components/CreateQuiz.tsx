import React, { useState, useRef } from 'react';
import { generateQuizQuestions } from '../services/geminiService';
import { addQuiz } from '../services/storageService';
import { Department, Quiz, Question } from '../types';
import { Sparkles, Save, Loader2, Plus, Trash2, Image as ImageIcon, X, CheckCircle2, Bot, FileText, Clock } from 'lucide-react';

interface CreateQuizProps {
  onCreated: () => void;
}

export const CreateQuiz: React.FC<CreateQuizProps> = ({ onCreated }) => {
  const [mode, setMode] = useState<'ai' | 'manual'>('ai');

  // AI State
  const [topic, setTopic] = useState('');
  const [aiDepartment, setAiDepartment] = useState<Department>(Department.GENERAL);
  const [loading, setLoading] = useState(false);
  const [generatedQuiz, setGeneratedQuiz] = useState<Quiz | null>(null);

  // Manual State
  const [manualTitle, setManualTitle] = useState('');
  const [manualDesc, setManualDesc] = useState('');
  const [manualDept, setManualDept] = useState<Department>(Department.GENERAL);
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: `q_${Date.now()}`,
      text: '',
      timeLimitSeconds: 30,
      options: [
        { id: `opt_1_${Date.now()}`, text: '' },
        { id: `opt_2_${Date.now()}`, text: '' },
        { id: `opt_3_${Date.now()}`, text: '' },
        { id: `opt_4_${Date.now()}`, text: '' },
      ],
      correctOptionId: '',
      imageUrl: ''
    }
  ]);

  // AI Handlers
  const handleGenerate = async () => {
    if (!topic) return;
    setLoading(true);
    try {
      const qs = await generateQuizQuestions(topic, 5);
      const newQuiz: Quiz = {
        id: `quiz_${Date.now()}`,
        title: topic,
        description: `AI Generated physiology quiz about ${topic}`,
        department: aiDepartment,
        questions: qs,
        createdAt: Date.now()
      };
      setGeneratedQuiz(newQuiz);
    } catch (e) {
      alert("Failed to generate quiz. Ensure API Key is set.");
    } finally {
      setLoading(false);
    }
  };

  const saveAiQuiz = () => {
    if (generatedQuiz) {
      addQuiz(generatedQuiz);
      onCreated();
    }
  };

  // Manual Handlers
  const addQuestion = () => {
    const ts = Date.now();
    setQuestions([
      ...questions,
      {
        id: `q_${ts}`,
        text: '',
        timeLimitSeconds: 30,
        options: [
          { id: `opt_${ts}_1`, text: '' },
          { id: `opt_${ts}_2`, text: '' },
          { id: `opt_${ts}_3`, text: '' },
          { id: `opt_${ts}_4`, text: '' },
        ],
        correctOptionId: '',
        imageUrl: ''
      }
    ]);
  };

  const removeQuestion = (index: number) => {
    const newQ = [...questions];
    newQ.splice(index, 1);
    setQuestions(newQ);
  };

  const updateQuestion = (index: number, field: keyof Question, value: any) => {
    const newQ = [...questions];
    newQ[index] = { ...newQ[index], [field]: value };
    setQuestions(newQ);
  };

  const updateOption = (qIndex: number, oIndex: number, text: string) => {
    const newQ = [...questions];
    newQ[qIndex].options[oIndex].text = text;
    setQuestions(newQ);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, qIndex: number) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateQuestion(qIndex, 'imageUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveManualQuiz = () => {
    // Validation
    if (!manualTitle.trim()) return alert("Please enter a quiz title");
    if (questions.some(q => !q.text.trim())) return alert("All questions must have text");
    if (questions.some(q => !q.correctOptionId)) return alert("Please select a correct answer for all questions");
    if (questions.some(q => q.options.some(o => !o.text.trim()))) return alert("All options must be filled");

    const newQuiz: Quiz = {
      id: `manual_${Date.now()}`,
      title: manualTitle,
      description: manualDesc || 'Custom Quiz',
      department: manualDept,
      questions: questions,
      createdAt: Date.now()
    };
    addQuiz(newQuiz);
    onCreated();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      
      {/* Mode Switcher */}
      <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-200 w-fit mx-auto">
        <button
          onClick={() => setMode('ai')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
            mode === 'ai' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          <Bot size={18} />
          AI Generator
        </button>
        <button
          onClick={() => setMode('manual')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
            mode === 'manual' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          <FileText size={18} />
          Manual Builder
        </button>
      </div>

      {/* AI MODE */}
      {mode === 'ai' && (
        <div className="animate-fade-in space-y-8">
           <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-8 text-white shadow-lg">
            <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
              <Sparkles className="text-yellow-300" />
              AI Quiz Generator (Physiology)
            </h2>
            <p className="text-indigo-100 mb-6">Enter a physiology topic (e.g., "Cardiac Cycle", "Renal Clearance") and let AI generate MBBS level MCQs.</p>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-indigo-100 mb-1">Topic</label>
                  <input 
                    type="text" 
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., Renal Clearance Mechanisms"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-indigo-200 focus:outline-none focus:ring-2 focus:ring-white/50"
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-indigo-100 mb-1">System</label>
                   <select 
                     value={aiDepartment}
                     onChange={(e) => setAiDepartment(e.target.value as Department)}
                     className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/50 [&>option]:text-black"
                   >
                     {Object.values(Department).map(d => (
                       <option key={d} value={d}>{d}</option>
                     ))}
                   </select>
                </div>
              </div>

              <button 
                onClick={handleGenerate}
                disabled={loading || !topic}
                className="w-full bg-white text-indigo-600 font-bold py-3 rounded-xl hover:bg-indigo-50 transition flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                Generate Physiology Quiz
              </button>
            </div>
          </div>

          {generatedQuiz && (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 animate-fade-in">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Preview</h3>
              <div className="p-4 bg-gray-50 rounded-lg mb-6">
                 <div className="font-semibold text-gray-900">{generatedQuiz.questions.length} Questions generated</div>
                 <ul className="list-disc list-inside text-sm text-gray-600 mt-2">
                   {generatedQuiz.questions.map(q => (
                     <li key={q.id} className="truncate">{q.text}</li>
                   ))}
                 </ul>
              </div>
              <button 
                onClick={saveAiQuiz}
                className="w-full bg-green-600 text-white font-bold py-3 rounded-xl hover:bg-green-700 transition flex items-center justify-center gap-2"
              >
                <Save size={18} />
                Publish Quiz
              </button>
            </div>
          )}
        </div>
      )}

      {/* MANUAL MODE */}
      {mode === 'manual' && (
        <div className="animate-fade-in space-y-8">
          {/* Quiz Details */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <FileText size={20} className="text-blue-600"/>
              Quiz Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quiz Title</label>
                <input
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  placeholder="e.g. Midterm 1: General Physiology"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">System</label>
                <select
                  value={manualDept}
                  onChange={(e) => setManualDept(e.target.value as Department)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-100 outline-none"
                >
                  {Object.values(Department).map(d => (
                     <option key={d} value={d}>{d}</option>
                   ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={manualDesc}
                onChange={(e) => setManualDesc(e.target.value)}
                placeholder="Brief description of the test (e.g. covering Guyton Ch 1-5)..."
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-100 outline-none h-20 resize-none"
              />
            </div>
          </div>

          {/* Questions Builder */}
          <div className="space-y-6">
            {questions.map((q, qIndex) => (
              <div key={q.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 relative group">
                <button
                  onClick={() => removeQuestion(qIndex)}
                  className="absolute top-4 right-4 text-gray-300 hover:text-red-500 transition-colors"
                  title="Remove Question"
                >
                  <Trash2 size={20} />
                </button>

                <div className="flex items-center gap-3 mb-4">
                  <span className="bg-blue-100 text-blue-700 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                    {qIndex + 1}
                  </span>
                  <h4 className="font-bold text-gray-700">Question {qIndex + 1}</h4>
                </div>

                {/* Question Text & Timer */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="md:col-span-3">
                    <input
                      value={q.text}
                      onChange={(e) => updateQuestion(qIndex, 'text', e.target.value)}
                      placeholder="Enter clinical vignette or question text..."
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 outline-none text-lg font-medium"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-3 bg-gray-50">
                      <Clock size={18} className="text-gray-500" />
                      <input
                        type="number"
                        value={q.timeLimitSeconds}
                        onChange={(e) => updateQuestion(qIndex, 'timeLimitSeconds', parseInt(e.target.value) || 10)}
                        className="w-full bg-transparent outline-none font-mono"
                        min="5"
                        max="300"
                      />
                      <span className="text-gray-500 text-sm">sec</span>
                    </div>
                  </div>
                </div>

                {/* Image Upload */}
                <div className="mb-6">
                  <div className="flex items-start gap-4">
                    {q.imageUrl ? (
                      <div className="relative w-48 h-32 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 group-image">
                        <img src={q.imageUrl} alt="Preview" className="w-full h-full object-contain" />
                        <button
                          onClick={() => updateQuestion(qIndex, 'imageUrl', '')}
                          className="absolute top-1 right-1 bg-black/50 hover:bg-red-600 text-white p-1 rounded-full transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-48 h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <ImageIcon className="text-gray-400 mb-2" size={24} />
                        <span className="text-xs text-gray-500 font-medium text-center">Upload Graph/Histology<br/>(Optional)</span>
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, qIndex)} />
                      </label>
                    )}
                  </div>
                </div>

                {/* Options */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {q.options.map((opt, oIndex) => (
                    <div 
                      key={opt.id} 
                      className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-colors ${
                        q.correctOptionId === opt.id ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200'
                      }`}
                    >
                      <button
                        onClick={() => updateQuestion(qIndex, 'correctOptionId', opt.id)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          q.correctOptionId === opt.id ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-gray-300 hover:border-emerald-400'
                        }`}
                      >
                         {q.correctOptionId === opt.id && <CheckCircle2 size={14} />}
                      </button>
                      <input
                        value={opt.text}
                        onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                        placeholder={`Option ${oIndex + 1}`}
                        className="w-full bg-transparent outline-none text-gray-700 placeholder-gray-400"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-4">
            <button
              onClick={addQuestion}
              className="w-full py-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 font-bold hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              Add Another Question
            </button>

            <button
              onClick={saveManualQuiz}
              className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
            >
              <Save size={20} />
              Save & Publish Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
};