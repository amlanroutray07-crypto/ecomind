import React from 'react';
import PropTypes from 'prop-types';
import { Compass, BarChart3, Trophy, Globe } from 'lucide-react';

const SUGGESTIONS = [
  { text: 'How can I reduce my transport emissions?', icon: Compass },
  { text: "What's my biggest carbon category?", icon: BarChart3 },
  { text: 'Give me a 7-day eco challenge', icon: Trophy },
  { text: 'How do I compare to global average?', icon: Globe }
];

export default function SuggestionChips({ onSelectSuggestion, disabled = false }) {
  return (
    <div className="flex flex-wrap gap-2 pt-2" aria-label="Suggested chat questions">
      {SUGGESTIONS.map((sug, idx) => {
        const Icon = sug.icon;
        return (
          <button
            key={idx}
            onClick={() => onSelectSuggestion(sug.text)}
            disabled={disabled}
            className="flex items-center gap-1.5 cursor-pointer px-3.5 py-2 text-xs font-semibold bg-slate-900 hover:bg-slate-850 disabled:bg-slate-900/50 text-slate-300 disabled:text-slate-500 border border-slate-800 disabled:border-slate-900 hover:border-emerald-500/20 rounded-full transition-all duration-200 disabled:cursor-not-allowed focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <Icon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">{sug.text}</span>
          </button>
        );
      })}
    </div>
  );
}

SuggestionChips.propTypes = {
  onSelectSuggestion: PropTypes.func.isRequired,
  disabled: PropTypes.bool
};
