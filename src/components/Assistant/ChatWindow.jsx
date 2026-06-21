import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Send, Trash2, ShieldAlert, Sparkles, Loader } from 'lucide-react';
import MessageBubble from './MessageBubble';
import SuggestionChips from './SuggestionChips';
import ErrorBoundary from './ErrorBoundary';

function ChatWindowContent({ messages, isLoading, error, activeModel, onActiveModelChange, onSendMessage, onRetryLastMessage, onClearChat }) {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  // Auto scroll to bottom when messages load or load state triggers
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = (e) => {
    if (e) e.preventDefault();
    if (isLoading || !inputValue.trim()) return;
    
    onSendMessage(inputValue.trim());
    setInputValue('');
  };

  const handleSuggestionSelect = (suggestionText) => {
    if (isLoading) return;
    onSendMessage(suggestionText);
  };

  const getModelLabel = () => {
    if (activeModel.includes('free')) return 'Free Model';
    return 'Claude API';
  };

  return (
    <div className="glass-panel card-3d rounded-3xl p-4 sm:p-6 flex flex-col h-[500px] transition-all duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-950 border border-emerald-500/20 text-emerald-400 rounded-lg shadow-inner shadow-emerald-500/10">
            <Sparkles className="w-4 h-4 animate-pulse-glow" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-slate-100 text-sm sm:text-base">EcoMind Advisor</h3>
            <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              {getModelLabel()} Active
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Model Selector Dropdown */}
          <label htmlFor="chat-model-select" className="sr-only">Choose AI Model</label>
          <select
            id="chat-model-select"
            value={activeModel}
            onChange={(e) => onActiveModelChange(e.target.value)}
            disabled={isLoading}
            className="bg-slate-950 text-[11px] text-slate-300 border border-slate-800 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="minimax/minimax-m3">Minimax M3 (Reasoning)</option>
            <option value="liquid/lfm-2.5-1.2b-thinking:free">LFM 2.5 Thinking (Free)</option>
            <option value="google/gemma-4-31b-it:free">Gemma 4 31B (Free)</option>
            <option value="meta-llama/llama-3.3-70b-instruct:free">Llama 3.3 70B (Free)</option>
            <option value="anthropic/claude-sonnet-4">Claude 3.5 Sonnet v4</option>
            <option value="anthropic/claude-sonnet-latest">Claude Sonnet Latest</option>
          </select>

          <button
            onClick={onClearChat}
            aria-label="Clear chat messages"
            className="p-2 text-slate-500 hover:text-slate-350 hover:bg-slate-805 rounded-xl transition-all cursor-pointer focus:outline-none focus:ring-1 focus:ring-emerald-500 shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Message History */}
      <div 
        className="flex-1 overflow-y-auto pr-1 space-y-4 mb-3"
        role="log"
        aria-label="Chat history log"
      >
        {messages.map((msg, index) => (
          <MessageBubble key={index} message={msg} />
        ))}

        {/* Loading Indicator Bubble */}
        {isLoading && (
          <div className="flex gap-3 max-w-[85%] self-start animate-fade-in-fast">
            <div className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center border bg-emerald-950/40 border-emerald-500/20 text-emerald-400 font-display text-sm font-bold shadow-inner shadow-emerald-500/10">
              🤖
            </div>
            <div className="bg-slate-900 border border-slate-800/80 rounded-2xl rounded-tl-none px-4 py-3 text-slate-400 text-xs sm:text-sm flex flex-col gap-2 min-w-[200px] shadow-lg">
              <div className="flex items-center gap-2 text-emerald-400 font-medium">
                EcoMind is thinking
                <span className="flex space-x-1 ml-1">
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                </span>
              </div>
              <div className="space-y-2 mt-1">
                <div className="h-2 w-3/4 skeleton rounded-full"></div>
                <div className="h-2 w-full skeleton rounded-full" style={{ animationDelay: '0.2s' }}></div>
                <div className="h-2 w-5/6 skeleton rounded-full" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}

        {/* Error Alert inside scroll view */}
        {error && (
          <div 
            role="alert"
            className="bg-rose-950/30 border border-rose-500/30 rounded-xl p-3 text-xs sm:text-sm text-rose-300 flex items-start gap-2.5 animate-shake animate-error-pulse"
          >
            <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5 animate-scale-bounce" />
            <div className="space-y-1.5">
              <p className="font-semibold">Connection Issue</p>
              <p className="text-rose-400/90">{error}</p>
              <button
                onClick={onRetryLastMessage}
                className="cursor-pointer text-xs font-bold text-rose-300 hover:text-rose-200 underline focus:outline-none focus:ring-1 focus:ring-rose-500 transition-colors"
              >
                Retry last question
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area & suggestions */}
      <div className="mt-auto space-y-3 shrink-0">
        <SuggestionChips onSelectSuggestion={handleSuggestionSelect} disabled={isLoading} />
        
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask EcoMind something... (e.g. How can I lower food emissions?)"
            disabled={isLoading}
            aria-label="Type your question for EcoMind"
            className="flex-1 bg-slate-950 text-slate-200 border border-slate-800 disabled:border-slate-900 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            aria-label="Send message"
            className="cursor-pointer p-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-650 rounded-xl transition-all duration-200 disabled:cursor-not-allowed shrink-0 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-emerald-500"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}

ChatWindowContent.propTypes = {
  messages: PropTypes.arrayOf(
    PropTypes.shape({
      role: PropTypes.string.isRequired,
      content: PropTypes.string.isRequired,
      timestamp: PropTypes.string.isRequired
    })
  ).isRequired,
  isLoading: PropTypes.bool.isRequired,
  error: PropTypes.string,
  activeModel: PropTypes.string.isRequired,
  onActiveModelChange: PropTypes.func.isRequired,
  onSendMessage: PropTypes.func.isRequired,
  onRetryLastMessage: PropTypes.func.isRequired,
  onClearChat: PropTypes.func.isRequired
};

export default function ChatWindow(props) {
  return (
    <ErrorBoundary>
      <ChatWindowContent {...props} />
    </ErrorBoundary>
  );
}
