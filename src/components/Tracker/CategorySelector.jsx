import React from 'react';
import PropTypes from 'prop-types';
import { Car, Utensils, Home, ShoppingBag } from 'lucide-react';

const CATEGORIES = [
  { id: 'transport', label: 'Transport', icon: Car, color: 'text-sky-400 bg-sky-950/40 border-sky-500/20 active:bg-sky-950/70' },
  { id: 'food', label: 'Food & Diet', icon: Utensils, color: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/20 active:bg-emerald-950/70' },
  { id: 'home', label: 'Home Energy', icon: Home, color: 'text-amber-400 bg-amber-950/40 border-amber-500/20 active:bg-amber-950/70' },
  { id: 'shopping', label: 'Shopping', icon: ShoppingBag, color: 'text-purple-400 bg-purple-950/40 border-purple-500/20 active:bg-purple-950/70' }
];

export default function CategorySelector({ activeCategory, onSelectCategory }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6" role="tablist" aria-label="Carbon category tabs">
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isActive = activeCategory === cat.id;
        
        return (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(cat.id)}
            role="tab"
            aria-selected={isActive}
            aria-controls="activity-logger-panel"
            id={`category-tab-${cat.id}`}
            className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-emerald-500 cursor-pointer ${
              isActive 
                ? 'bg-slate-800 border-slate-600 shadow-lg scale-105 ring-2 ring-emerald-500' 
                : `${cat.color} hover:scale-102 hover:border-slate-700`
            }`}
          >
            <Icon className="w-8 h-8 mb-2" />
            <span className="font-display font-medium text-sm">{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
}

CategorySelector.propTypes = {
  activeCategory: PropTypes.string.isRequired,
  onSelectCategory: PropTypes.func.isRequired,
};
