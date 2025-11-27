import React from 'react';
import { User, UserRole } from '../types';
import { LogOut, LayoutDashboard, BarChart3, GraduationCap, PlusCircle, Activity } from 'lucide-react';

interface LayoutProps {
  user: User;
  children: React.ReactNode;
  onLogout: () => void;
  currentView: string;
  onChangeView: (view: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ user, children, onLogout, currentView, onChangeView }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar / Navbar */}
      <aside className="bg-white border-r border-gray-200 md:w-64 flex-shrink-0 sticky top-0 md:h-screen z-10">
        <div className="p-6 border-b border-gray-100 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Activity className="text-white w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-lg text-gray-800 block leading-tight">Physio Quiz</span>
            <span className="text-xs text-blue-600 font-semibold tracking-wider">MBBS PRO</span>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          <button
            onClick={() => onChangeView('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
              currentView === 'dashboard' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <LayoutDashboard size={20} />
            Systems Tests
          </button>
          
          <button
            onClick={() => onChangeView('analysis')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
              currentView === 'analysis' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <BarChart3 size={20} />
            My Progress
          </button>

          {user.role === 'ADMIN' && (
             <button
             onClick={() => onChangeView('create')}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
               currentView === 'create' ? 'bg-purple-50 text-purple-600 font-medium' : 'text-gray-600 hover:bg-gray-50'
             }`}
           >
             <PlusCircle size={20} />
             Add Questions
           </button>
          )}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-100 bg-white">
          <div className="flex items-center gap-3 mb-4 px-2">
            <img src={user.avatar} alt="Profile" className="w-10 h-10 rounded-full border border-gray-200" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};