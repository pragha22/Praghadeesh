import React, { useState } from 'react';
import { Bell, Search, User as UserIcon, LogIn, FolderClock, LogOut, LayoutDashboard, FilePlus2, Command } from 'lucide-react';
import { useAuth } from './AuthContext';
import { Sidebar } from './components/Sidebar';
import { StudentApplication } from './components/StudentApplication';
import { AssessorDashboard } from './components/AssessorDashboard';
import { ApplicationDetail } from './components/ApplicationDetail';
import { CourseHistory } from './components/CourseHistory';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  const { profile, loading, isAuthReady, login, logout } = useAuth();
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const handleReview = (id: string) => {
    setSelectedAppId(id);
    setActiveView('application-detail');
  };

  const handleBack = () => {
    setSelectedAppId(null);
    setActiveView('dashboard');
  };

  if (loading || !isAuthReady) {
    return (
      <div className="h-screen flex items-center justify-center bg-crx-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-crx-gray-200 border-t-crx-primary rounded-full animate-spin"></div>
          <p className="text-crx-gray-500 font-medium tracking-tight">Loading EduCred...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="h-screen flex items-center justify-center bg-crx-gray-50 px-4">
        <div className="max-w-md w-full bg-white rounded-crx-lg shadow-crx-lg p-10 border border-crx-gray-100">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-crx-primary p-3 rounded-crx-md shadow-crx-md shadow-crx-primary/20">
              <FolderClock className="text-white w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-crx-text-2xl font-bold text-crx-gray-900 tracking-tight leading-none">EduCred</h1>
              <span className="text-[10px] font-black text-crx-primary uppercase tracking-widest mt-1">Creatrix Campus</span>
            </div>
          </div>
          <h2 className="text-crx-text-xl font-bold text-crx-gray-900 mb-2">Welcome back</h2>
          <p className="text-crx-gray-500 mb-8 leading-relaxed text-crx-text-sm">Sign in to manage your credit transfers and exemptions.</p>
          
          <form onSubmit={async (e) => { 
            e.preventDefault(); 
            await login(loginEmail); 
            setLoginEmail('');
          }} className="space-y-4">
            <div>
              <label className="crx-label">Email Address</label>
              <input 
                type="email" 
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="student@university.edu"
                className="crx-input"
              />
            </div>
            <button 
              type="submit"
              className="w-full crx-btn-primary flex items-center justify-center gap-2 py-4"
            >
              <LogIn className="w-5 h-5" />
              Sign In
            </button>
          </form>
          
          <div className="mt-8 pt-8 border-t border-crx-gray-100 text-center">
            <p className="text-crx-gray-400 text-[10px] font-black uppercase tracking-widest">Demo System - No password required</p>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    if (selectedAppId) {
      return <ApplicationDetail applicationId={selectedAppId} onBack={handleBack} />;
    }

    switch (activeView) {
      case 'new-application':
        return <StudentApplication onComplete={() => setActiveView('dashboard')} />;
      case 'course-history':
        return <CourseHistory onReview={handleReview} />;
      case 'dashboard':
      case 'my-applications':
        if (profile.role === 'student') {
          return (
            <div className="p-8 max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                <div>
                  <nav className="flex items-center gap-2 text-crx-text-sm text-crx-gray-500 mb-2">
                    <span>Home</span>
                    <span>/</span>
                    <span className="text-crx-primary font-medium">My Applications</span>
                  </nav>
                  <h1 className="text-crx-text-4xl font-bold text-crx-gray-900">My Applications</h1>
                  <p className="text-crx-gray-600 mt-1">Track your credit transfer requests and status.</p>
                </div>
                <button 
                  onClick={() => setActiveView('new-application')}
                  className="crx-btn-primary flex items-center gap-2"
                >
                  <FilePlus2 className="w-5 h-5" />
                  New Application
                </button>
              </div>
              <AssessorDashboard onReview={handleReview} studentId={profile.uid} searchTerm={searchTerm} />
            </div>
          );
        }
        return (
          <div className="p-8 max-w-7xl mx-auto">
            <div className="mb-8">
              <nav className="flex items-center gap-2 text-crx-text-sm text-crx-gray-500 mb-2">
                <span>Home</span>
                <span>/</span>
                <span className="text-crx-primary font-medium">Dashboard</span>
              </nav>
              <h1 className="text-crx-text-4xl font-bold text-crx-gray-900">Review Queue</h1>
              <p className="text-crx-gray-600 mt-1">Manage pending credit transfer applications for review.</p>
            </div>
            <AssessorDashboard onReview={handleReview} searchTerm={searchTerm} />
          </div>
        );
      default:
        return (
          <div className="h-full flex items-center justify-center text-crx-gray-400">
            <div className="text-center max-w-sm">
              <div className="bg-crx-gray-100 w-16 h-16 rounded-crx-full flex items-center justify-center mx-auto mb-4">
                <LayoutDashboard className="w-8 h-8 opacity-40" />
              </div>
              <h3 className="text-crx-text-lg font-bold text-crx-gray-900">View under construction</h3>
              <p className="text-crx-text-sm mt-2 text-crx-gray-500">This module is being prepared for the next release. Check back soon!</p>
              <button 
                onClick={() => setActiveView('dashboard')}
                className="mt-6 crx-btn-secondary text-crx-text-sm"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <ErrorBoundary>
      <div className="h-screen flex overflow-hidden bg-crx-gray-50">
        <Sidebar activeView={activeView} setActiveView={(view) => { setActiveView(view); setSelectedAppId(null); }} />

        <main className="flex-1 flex flex-col h-full overflow-hidden">
          <header className="h-20 bg-white border-b border-crx-gray-200 flex items-center justify-between px-8 z-10 shrink-0">
            <div className="flex items-center gap-4 bg-crx-gray-50 px-4 py-2.5 rounded-crx border border-crx-gray-200 w-full max-w-md group focus-within:border-crx-primary focus-within:ring-4 focus-within:ring-crx-primary/5 transition-all">
              <Search className="text-crx-gray-400 w-5 h-5 group-focus-within:text-crx-primary transition-colors" />
              <input 
                type="text" 
                placeholder="Search applications, courses..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent border-none outline-none text-crx-text-sm w-full text-crx-gray-700 font-medium placeholder:text-crx-gray-400"
              />
              <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 bg-crx-gray-200 rounded text-[10px] font-black text-crx-gray-500 uppercase">
                <Command className="w-2.5 h-2.5" /> K
              </div>
            </div>

            <div className="flex items-center gap-6">
              <button className="relative p-2 text-crx-gray-400 hover:text-crx-primary transition-colors">
                <Bell className="w-6 h-6" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-crx-error rounded-full border-2 border-white"></span>
              </button>
              
              <div className="flex items-center gap-3 pl-6 border-l border-crx-gray-200">
                <div className="text-right hidden sm:block">
                  <p className="text-crx-text-sm font-bold text-crx-gray-900 leading-none mb-1">
                    {profile.displayName || profile.email?.split('@')[0]}
                  </p>
                  <p className="text-[10px] text-crx-gray-400 font-black uppercase tracking-widest">{profile.role}</p>
                </div>
                <div className="w-10 h-10 bg-crx-primary rounded-crx-md flex items-center justify-center text-white font-bold shadow-crx-md shadow-crx-primary/20">
                  {(profile.displayName || profile.email || 'U').charAt(0).toUpperCase()}
                </div>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {renderContent()}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  );
}
