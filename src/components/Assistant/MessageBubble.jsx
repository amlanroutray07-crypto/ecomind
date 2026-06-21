import React from 'react';
import PropTypes from 'prop-types';
import { User } from 'lucide-react';

// A simple utility to parse basic markdown headings, bold text, and lists safely
function parseMarkdown(text) {
  if (!text) return '';
  
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    let content = line;
    
    // Headings (###)
    if (content.startsWith('### ')) {
      const headingText = content.replace('### ', '');
      return (
        <h4 key={idx} className="font-display font-bold text-slate-200 text-sm sm:text-base mt-3 mb-1.5 first:mt-0">
          {renderBoldText(headingText)}
        </h4>
      );
    }
    
    // Bullet points (* or -)
    if (content.startsWith('* ') || content.startsWith('- ')) {
      const bulletText = content.substring(2);
      return (
        <li key={idx} className="ml-4 list-disc text-slate-300 text-xs sm:text-sm my-0.5">
          {renderBoldText(bulletText)}
        </li>
      );
    }
    
    // Regular paragraph lines
    if (content.trim() === '') {
      return <div key={idx} className="h-2" />;
    }
    
    return (
      <p key={idx} className="text-slate-300 text-xs sm:text-sm leading-relaxed my-1">
        {renderBoldText(content)}
      </p>
    );
  });
}

// Helper to replace **bold** with <strong> elements
function renderBoldText(text) {
  const parts = text.split(/\*\*([^*]+)\*\*/g);
  if (parts.length === 1) return text;
  
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      return <strong key={i} className="font-semibold text-emerald-400">{part}</strong>;
    }
    return part;
  });
}

export default function MessageBubble({ message }) {
  const isAssistant = message.role === 'assistant';
  
  return (
    <div className={`flex gap-3 max-w-[85%] ${isAssistant ? 'self-start' : 'self-end flex-row-reverse'}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center border font-display text-sm font-bold ${
        isAssistant 
          ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400' 
          : 'bg-slate-800 border-slate-700 text-slate-300'
      }`}>
        {isAssistant ? '🤖' : <User className="w-4 h-4" />}
      </div>

      {/* Bubble Content */}
      <div className={`rounded-2xl px-4 py-3 border shadow-sm ${
        isAssistant 
          ? 'bg-slate-900 border-slate-800/80 rounded-tl-none text-slate-200' 
          : 'bg-emerald-950/20 border-emerald-500/20 rounded-tr-none text-slate-100'
      }`}>
        <div className="space-y-1">
          {isAssistant && message.reasoning && (
            <details className="mb-3 bg-slate-950/60 border border-slate-850 rounded-xl p-2.5 text-[11px] text-slate-450 font-mono cursor-pointer select-none">
              <summary className="font-semibold text-emerald-500/95 hover:text-emerald-400 outline-none transition-colors">
                Thinking Process...
              </summary>
              <div className="mt-2 text-[11px] whitespace-pre-wrap leading-relaxed border-t border-slate-855 pt-2 font-sans select-text text-slate-350">
                {message.reasoning}
              </div>
            </details>
          )}
          {isAssistant ? parseMarkdown(message.content) : <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line">{message.content}</p>}
        </div>
        
        {/* Timestamp */}
        <span className="block text-[10px] text-slate-500 text-right mt-1.5 font-mono">
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}

MessageBubble.propTypes = {
  message: PropTypes.shape({
    role: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    reasoning: PropTypes.string,
    reasoning_details: PropTypes.array,
    timestamp: PropTypes.string.isRequired
  }).isRequired
};

