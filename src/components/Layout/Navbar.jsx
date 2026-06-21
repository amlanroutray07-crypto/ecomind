import React from 'react';
import PropTypes from 'prop-types';
import { Flame, Trophy, Menu, Leaf, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function Navbar({ activeStreak, badgeCount, onToggleSidebar }) {
  const { logout } = useAuth();

  return (
    <header className="sticky top-4 z-40 w-full lg:w-auto lg:mx-4 glass-panel rounded-none lg:rounded-3xl px-4 sm:px-6 py-4 flex items-center justify-between mb-8">
      {/* Brand Logo */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleSidebar}
          aria-label="Open sidebar menu"
          className="lg:hidden p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-900 rounded-xl transition-all cursor-pointer focus:outline-none focus:ring-1 focus:ring-emerald-500 mr-1"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
            <Leaf className="w-4.5 h-4.5 text-emerald-400 animate-pulse" />
          </div>
          <span className="font-display font-extrabold text-lg sm:text-xl bg-gradient-to-r from-emerald-400 to-teal-500 bg-clip-text text-transparent">
            EcoMind
          </span>
        </div>
      </div>

      {/* Gamification Stats */}
      <div className="flex items-center gap-3">
        {/* Streak Counter */}
        <div 
          className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-950/30 border border-amber-500/10 rounded-xl text-amber-400"
          title="Daily logging streak"
          aria-label={`Current logging streak is ${activeStreak} days`}
        >
          <Flame className={`w-4 h-4 ${activeStreak > 0 ? 'fill-amber-500 animate-bounce' : 'text-slate-500'}`} />
          <span className="text-xs font-bold font-mono">
            {activeStreak} {activeStreak === 1 ? 'day' : 'days'}
          </span>
        </div>

        {/* Badge Indicator */}
        <div 
          className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-950/30 border border-purple-500/10 rounded-xl text-purple-400"
          title="Earned badges count"
          aria-label={`You have earned ${badgeCount} badges`}
        >
          <Trophy className="w-4 h-4 fill-purple-500" />
          <span className="text-xs font-bold font-mono">
            {badgeCount} {badgeCount === 1 ? 'badge' : 'badges'}
          </span>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          title="Sign Out"
          className="ml-2 p-1.5 sm:px-3 sm:py-1.5 bg-slate-900 border border-slate-800 hover:border-rose-500/30 text-slate-400 hover:text-rose-400 rounded-xl transition-all flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-1 focus:ring-rose-500"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-xs font-semibold hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
}

Navbar.propTypes = {
  activeStreak: PropTypes.number.isRequired,
  badgeCount: PropTypes.number.isRequired,
  onToggleSidebar: PropTypes.func.isRequired,
};
