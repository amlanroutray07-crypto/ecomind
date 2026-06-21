import React from 'react';
import PropTypes from 'prop-types';
import { LayoutDashboard, ClipboardList, MessageSquare, Target, Award, X, Sparkles } from 'lucide-react';

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'logger', label: 'Activity Logger', icon: ClipboardList },
  { id: 'advisor', label: 'AI Eco Advisor', icon: MessageSquare },
  { id: 'goals', label: 'Goals & Targets', icon: Target },
  { id: 'badges', label: 'Badges & Streak', icon: Award }
];

export default function Sidebar({ activeView, onViewChange, isOpen, onClose }) {
  return (
    <>
      {/* Mobile Backdrop overlay */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 z-45 bg-slate-950/60 backdrop-blur-sm lg:hidden transition-all duration-300"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 glass-panel border-r-0 lg:border lg:rounded-3xl lg:mx-4 lg:my-6 px-4 py-6 flex flex-col justify-between transform transition-transform duration-500 ease-in-out lg:translate-x-0 lg:static lg:h-[calc(100vh-120px)] ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        role="navigation"
        aria-label="Main sidebar navigation"
      >
        <div className="space-y-6">
          {/* Header for mobile view */}
          <div className="flex items-center justify-between lg:hidden border-b border-slate-900 pb-4 mb-4">
            <span className="font-display font-bold text-slate-200">Menu</span>
            <button
              onClick={onClose}
              aria-label="Close sidebar menu"
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-900 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onViewChange(item.id);
                    onClose(); // auto close mobile drawer
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-display font-medium text-sm transition-all duration-200 cursor-pointer focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                    isActive 
                      ? 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-semibold shadow-lg shadow-emerald-500/5' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Promo Box */}
        <div className="p-4 bg-gradient-to-br from-emerald-950/20 to-slate-900 border border-emerald-500/15 rounded-2xl shadow-inner">
          <div className="flex gap-1.5 items-center mb-1.5">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="font-display font-bold text-slate-200 text-xs uppercase tracking-wider">EcoTip</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-normal">
            Logging daily makes you 3x more likely to lower your weekly carbon output!
          </p>
        </div>
      </aside>
    </>
  );
}

Sidebar.propTypes = {
  activeView: PropTypes.string.isRequired,
  onViewChange: PropTypes.func.isRequired,
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired
};
