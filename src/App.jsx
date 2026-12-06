import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import LoginPage from './components/LoginPage';
import DashboardHome from './components/DashboardHome';
import PYQs from './components/PYQs';
import SmartNotes from './components/SmartNotes';
import Strategy from './components/Strategy';
import EmergencyMode from './components/EmergencyMode';
import FloatingChat from './components/FloatingChat';
import DoubtSolver from './components/DoubtSolver';
import StudyTracker from './components/StudyTracker';
import AnalyticsReportViewer from './components/AnalyticsReportViewer';
import { ThemeProvider } from './context/ThemeContext';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('auth_status') === 'true');
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem('active_tab') || 'dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('auth_status', isLoggedIn);
    if (!isLoggedIn) localStorage.removeItem('active_tab');
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('active_tab', activeTab);
  }, [activeTab]);

  if (!isLoggedIn) {
    return <LoginPage onLogin={() => setIsLoggedIn(true)} />;
  }

  const tabTitles = {
    dashboard: 'Dashboard',
    pyqs: 'PYQ Explorer',
    notes: 'Smart Notes',
    strategy: 'Strategy',
    emergency: 'Emergency Mode',
    doubts: 'Doubt Solver',
    tracker: 'Study Tracker',
    analytics: 'Analytics Report',
  };

  return (
    <ThemeProvider>
      <div className="flex min-h-screen font-sans text-slate-100 overflow-hidden relative app-bg grid-overlay">
        
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onLogout={() => setIsLoggedIn(false)}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <div className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
          
          {/* Mobile Header */}
          <header className="lg:hidden flex items-center justify-between px-6 py-4 z-40 sticky top-0" style={{
            background: 'rgba(5, 10, 24, 0.85)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(139, 92, 246, 0.08)'
          }}>
            <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{
                 background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                 boxShadow: '0 0 15px rgba(139, 92, 246, 0.3)'
               }}>
                  <span className="text-white font-black text-xs">C</span>
               </div>
               <span className="font-bold text-lg tracking-tight" style={{
                 background: 'linear-gradient(135deg, #c4b5fd, #67e8f9)',
                 WebkitBackgroundClip: 'text',
                 WebkitTextFillColor: 'transparent',
               }}>campusAI</span>
            </div>
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 rounded-xl text-white transition-colors"
              style={{ background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.15)' }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line></svg>
            </button>
          </header>

          <main className="flex-1 p-4 lg:p-8 overflow-y-auto scroll-smooth custom-scrollbar relative z-10 w-full">
            <div className="max-w-7xl mx-auto">
              <div className="mb-6 lg:mb-10 flex justify-between items-center">
                <h1 className="text-2xl lg:text-3xl font-black text-white tracking-tight">
                  {tabTitles[activeTab] || activeTab}
                </h1>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setActiveTab('tracker')}
                    className="p-2 hover:bg-white/5 rounded-full transition-all relative"
                    style={{ color: 'rgba(139, 92, 246, 0.6)' }}
                  >
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full" style={{
                      background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                      boxShadow: '0 0 8px rgba(139, 92, 246, 0.4)'
                    }}></span>
                    🔔
                  </button>
                </div>
              </div>

              {activeTab === 'dashboard' && <DashboardHome onTabChange={setActiveTab} />}
              {activeTab === 'pyqs' && <PYQs />}
              {activeTab === 'notes' && <SmartNotes />}
              {activeTab === 'strategy' && <Strategy />}
              {activeTab === 'emergency' && <EmergencyMode />}
              {activeTab === 'doubts' && <DoubtSolver />}
              {activeTab === 'tracker' && <StudyTracker />}
              {activeTab === 'analytics' && <AnalyticsReportViewer />}

            </div>
          </main>
        </div>
        
        <FloatingChat />
      </div>
    </ThemeProvider>
  );
}

export default App;
