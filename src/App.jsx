import React, { useState } from 'react';
import Navbar from './components/Layout/Navbar';
import Sidebar from './components/Layout/Sidebar';
import CarbonScore from './components/Dashboard/CarbonScore';
import WeeklyChart from './components/Dashboard/WeeklyChart';
import InsightCards from './components/Dashboard/InsightCards';
import CategorySelector from './components/Tracker/CategorySelector';
import ActivityLogger from './components/Tracker/ActivityLogger';
import EntryHistory from './components/Tracker/EntryHistory';
import ChatWindow from './components/Assistant/ChatWindow';
import GoalSetter from './components/Goals/GoalSetter';
import ProgressBar from './components/Goals/ProgressBar';
import { useCarbon } from './hooks/useCarbon';
import { useChat } from './hooks/useChat';
import { Trophy, Flame } from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import AuthPage from './components/Auth/AuthPage';

export default function App() {
  const { currentUser } = useAuth();

  const carbonContext = useCarbon();
  const chatContext = useChat(carbonContext);

  const [activeView, setActiveView] = useState('dashboard');
  const [activeCategory, setActiveCategory] = useState('transport');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (!currentUser) {
    return <AuthPage />;
  }

  // List of all potential badges for gamification panel
  const ALL_BADGES = [
    {
      id: 'badge-first-log',
      title: 'First Log',
      description: 'Initiated carbon journey by logging your first activity.',
      icon: '🌱',
      condition: 'Log at least 1 activity'
    },
    {
      id: 'badge-green-week',
      title: 'Green Week',
      description: 'Maintained a weekly carbon footprint below 50 kg CO₂e.',
      icon: '💚',
      condition: 'Weekly footprint < 50 kg CO₂e'
    },
    {
      id: 'badge-carbon-neutral',
      title: 'Carbon Neutral Day',
      description: 'Successfully kept a daily carbon footprint below 1.0 kg CO₂e.',
      icon: '🍃',
      condition: 'At least 1 day total < 1.0 kg CO₂e with active logs'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100 antialiased">
      {/* Header Navbar */}
      <Navbar 
        activeStreak={carbonContext.activeStreak} 
        badgeCount={carbonContext.earnedBadges.length}
        onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
      />

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <Sidebar 
          activeView={activeView}
          onViewChange={setActiveView}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Work Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {/* 1. Dashboard View */}
          {activeView === 'dashboard' && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-900 pb-3">
                <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-100 flex items-center gap-2">
                  <span>EcoMind Dashboard</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">Real-time overview of your carbon tracking metrics and trends.</p>
              </div>
              
              <CarbonScore weeklyTotal={carbonContext.weeklyTotals.total} />
              
              <WeeklyChart 
                trendData={carbonContext.weeklyTrend} 
                categoryTotals={carbonContext.weeklyTotals} 
              />
              
              <InsightCards categoryTotals={carbonContext.weeklyTotals} />
            </div>
          )}

          {/* 2. Activity Logger View */}
          {activeView === 'logger' && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-900 pb-3">
                <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-100">Log Activities</h2>
                <p className="text-xs text-slate-400 mt-1">Record your daily carbon impact by inputting activities across four main areas.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-4">
                  <CategorySelector 
                    activeCategory={activeCategory} 
                    onSelectCategory={setActiveCategory} 
                  />
                  <ActivityLogger 
                    category={activeCategory} 
                    onAddLog={carbonContext.addLog} 
                  />
                </div>
                <div className="lg:col-span-7">
                  <EntryHistory 
                    logs={carbonContext.logs}
                    onDeleteLog={carbonContext.deleteLog}
                    onClearLogs={carbonContext.clearLogs}
                    onResetToMock={carbonContext.resetToMock}
                  />
                </div>
              </div>
            </div>
          )}

          {/* 3. AI Eco Advisor View */}
          {activeView === 'advisor' && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-900 pb-3">
                <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-100">AI Carbon Advisor</h2>
                <p className="text-xs text-slate-400 mt-1">Discuss reduction strategies and carbon data insights directly with your personal EcoMind companion.</p>
              </div>

              <div className="max-w-3xl mx-auto w-full">
                <ChatWindow 
                  messages={chatContext.messages}
                  isLoading={chatContext.isLoading}
                  error={chatContext.error}
                  activeModel={chatContext.activeModel}
                  onActiveModelChange={chatContext.setActiveModel}
                  onSendMessage={chatContext.sendMessage}
                  onRetryLastMessage={chatContext.retryLastMessage}
                  onClearChat={chatContext.clearChat}
                />
              </div>
            </div>
          )}

          {/* 4. Goals View */}
          {activeView === 'goals' && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-900 pb-3">
                <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-100">Goals & Action Plans</h2>
                <p className="text-xs text-slate-400 mt-1">Set targets to curb weekly outputs and access customized, AI-designed carbon action templates.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GoalSetter 
                  reductionTarget={carbonContext.reductionTarget}
                  setReductionTarget={carbonContext.setReductionTarget}
                  actionPlan={carbonContext.actionPlan}
                  setActionPlan={carbonContext.setActionPlan}
                  weeklyTotals={carbonContext.weeklyTotals}
                />
                
                <ProgressBar 
                  weeklyTotal={carbonContext.weeklyTotals.total}
                  goalTargetLimit={carbonContext.goalTargetLimit}
                  progressPercentage={carbonContext.progressPercentage}
                />
              </div>
            </div>
          )}

          {/* 5. Badges & Streak View */}
          {activeView === 'badges' && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-900 pb-3">
                <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-100">Gamification & Achievements</h2>
                <p className="text-xs text-slate-400 mt-1">Track consecutive days logged and view your unlocked carbon action badges.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Streak overview card */}
                <div className="md:col-span-1 glass-panel glass-panel-hover rounded-3xl p-4 sm:p-6 text-center flex flex-col items-center justify-center transition-all duration-500">
                  <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-4">
                    <Flame className={`w-8 h-8 text-amber-500 ${carbonContext.activeStreak > 0 ? 'animate-bounce fill-amber-500' : 'text-slate-655'}`} />
                  </div>
                  <h3 className="font-display font-extrabold text-2xl text-slate-100">{carbonContext.activeStreak} Days</h3>
                  <span className="text-xs text-slate-400 font-medium uppercase tracking-wider mt-1">Active Streak</span>
                  <p className="text-xs text-slate-500 max-w-[200px] mt-4 leading-relaxed">
                    Log at least one carbon emission category each day to protect your streak.
                  </p>
                </div>

                {/* Badge list card */}
                <div className="md:col-span-2 glass-panel glass-panel-hover rounded-3xl p-4 sm:p-6 transition-all duration-500">
                  <h3 className="font-display font-bold text-slate-100 text-base mb-4 flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-purple-400" />
                    Unlocked Badges ({carbonContext.earnedBadges.length} / {ALL_BADGES.length})
                  </h3>

                  <div className="space-y-4">
                    {ALL_BADGES.map((badge) => {
                      const isUnlocked = carbonContext.earnedBadges.some(b => b.id === badge.id);
                      const earnedData = carbonContext.earnedBadges.find(b => b.id === badge.id);

                      return (
                        <div 
                          key={badge.id}
                          className={`flex items-start gap-4 p-4 border rounded-xl transition-all duration-300 ${
                            isUnlocked 
                              ? 'bg-slate-950/60 border-slate-850 hover:border-slate-800' 
                              : 'bg-slate-950/20 border-slate-900 opacity-50'
                          }`}
                        >
                          <div className={`w-12 h-12 rounded-xl shrink-0 flex items-center justify-center text-2xl ${
                            isUnlocked ? 'bg-slate-900 border border-slate-800 shadow-md' : 'bg-slate-900/50 border border-transparent'
                          }`}>
                            {isUnlocked ? badge.icon : '🔒'}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-4">
                              <h4 className="font-display font-semibold text-sm text-slate-205">{badge.title}</h4>
                              {isUnlocked && earnedData && (
                                <span className="text-[10px] text-emerald-400 font-mono font-semibold">
                                  Earned {new Date(earnedData.dateEarned).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 mt-1">{badge.description}</p>
                            <span className="inline-block text-[10px] bg-slate-900 border border-slate-850 text-slate-500 font-semibold px-2 py-0.5 rounded-full mt-2 font-mono">
                              Requirement: {badge.condition}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
