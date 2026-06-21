import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Target, Sparkles, Loader, CheckCircle, AlertCircle } from 'lucide-react';
import { fetchAIResponse } from '../../api/claude';

export default function GoalSetter({ 
  reductionTarget, 
  setReductionTarget, 
  actionPlan, 
  setActionPlan, 
  weeklyTotals 
}) {
  const [targetInput, setTargetInput] = useState(reductionTarget);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSaveGoal = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    const targetVal = parseInt(targetInput, 10);
    setReductionTarget(targetVal);

    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY || import.meta.env.VITE_ANTHROPIC_API_KEY;

    if (!apiKey) {
      // Simulation of AI plan generation
      setTimeout(() => {
        const targetLimit = (70 * (1 - targetVal / 100)).toFixed(1);
        const planText = `### 🎯 Your Custom ${targetVal}% Reduction Action Plan
To reach your new target limit of **${targetLimit} kg CO₂e/week** (a ${targetVal}% reduction from the 70 kg global average), try these three concrete actions:

1. **Optimize Commute Habits**: Swap at least 25% of your driving miles for train transit, walking, or bus travel.
2. **Implement Meatless Days**: Introduce 3 plant-based dinner days. Replacing beef meals (3.3 kg CO₂e each) with vegan ones (0.4 kg CO₂e) saves almost 9 kg CO₂e.
3. **Control House Heating**: Lower your thermostat by 1.5°C during the night. This action alone cuts home energy emissions by up to 10% weekly.

*(Demo Mode: Custom Claude 3.5 Sonnet action plan simulation)*`;
        
        setActionPlan(planText);
        setIsLoading(false);
        setSuccess(true);
      }, 1200);
      return;
    }

    const promptMessages = [{
      role: 'user',
      content: `The user set a weekly carbon reduction goal of ${targetVal}%. 
Their current weekly footprint is ${weeklyTotals.total.toFixed(1)} kg CO₂e.
The target weekly threshold they want to stay under is ${(70 * (1 - targetVal / 100)).toFixed(1)} kg CO₂e (based on global average 70 kg).

Generate a personalized, encouraging 3-step action plan to help them reach this goal.
Use clear headers and bullet points. Keep it practical, simple, and under 250 words.`
    }];

    try {
      const response = await fetchAIResponse(promptMessages, {
        weeklyTotal: weeklyTotals.total,
        categoryTotals: weeklyTotals
      });

      // fetchAIResponse returns { content, reasoning, reasoning_details }
      const responseText = typeof response === 'string' ? response : (response?.content || '');
      setActionPlan(responseText);
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError("Failed to generate custom action plan. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to parse markdown bold
  const renderBoldText = (text) => {
    if (!text.includes('**')) return text;
    const parts = text.split('**');
    return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-slate-100">{part}</strong> : part);
  };

  // Simple Markdown display helper for action plan
  const renderPlan = (planText) => {
    if (!planText) return null;
    return planText.split('\n').map((line, index) => {
      if (line.startsWith('### ')) {
        return (
          <h4 key={index} className="font-display font-bold text-slate-205 text-sm sm:text-base mt-4 mb-2 first:mt-0">
            {renderBoldText(line.replace('### ', ''))}
          </h4>
        );
      }
      if (line.startsWith('* ') || line.startsWith('- ')) {
        return (
          <li key={index} className="ml-4 list-disc text-slate-350 text-xs sm:text-sm my-1">
            {renderBoldText(line.replace(/^[*-\s]+/, ''))}
          </li>
        );
      }
      if (line.match(/^\d+\.\s/)) {
        return (
          <div key={index} className="pl-2 text-slate-350 text-xs sm:text-sm my-2">
            <strong className="text-emerald-400">{line.match(/^\d+\.\s/)[0]}</strong>
            {renderBoldText(line.replace(/^\d+\.\s/, ''))}
          </div>
        );
      }
      if (line.trim() === '') return <div key={index} className="h-2" />;
      return <p key={index} className="text-slate-355 text-xs sm:text-sm leading-relaxed my-1">{renderBoldText(line)}</p>;
    });
  };

  return (
    <div className="glass-panel card-3d shine-effect rounded-3xl p-4 sm:p-6 flex flex-col h-full justify-between transition-all duration-500">
      <div>
        <div className="flex gap-2 items-center text-slate-100 font-display font-semibold text-base mb-4">
          <Target className="w-5 h-5 text-emerald-400" />
          <span>Goal & Action Planner</span>
        </div>

        <form onSubmit={handleSaveGoal} className="space-y-4 mb-6">
          <div>
            <label htmlFor="goal-range" className="flex justify-between text-xs sm:text-sm font-medium text-slate-400 mb-2">
              <span>Weekly Reduction Target:</span>
              <span className="text-emerald-400 font-bold font-display">{targetInput}% reduction</span>
            </label>
            <input
              type="range"
              id="goal-range"
              min="5"
              max="70"
              step="5"
              value={targetInput}
              onChange={(e) => {
                setTargetInput(parseInt(e.target.value, 10));
                setSuccess(false);
              }}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
              <span>5% (Conservative)</span>
              <span>70% (Ultra Eco)</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full cursor-pointer bg-slate-800 hover:bg-slate-700 text-slate-100 disabled:text-slate-500 font-semibold border border-slate-700 hover:border-emerald-500/20 rounded-xl py-2.5 px-4 flex items-center justify-center gap-2 transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {isLoading ? (
              <>
                <Loader className="w-4 h-4 animate-spin text-emerald-400" />
                Generating Plan...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Set Goal & Get AI Plan
              </>
            )}
          </button>
        </form>
      </div>

      {/* Action Plan Output Container */}
      <div className="flex-1 overflow-y-auto max-h-[220px] bg-slate-950/60 border border-slate-850 rounded-xl p-4">
        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-4 bg-slate-850 rounded w-2/3" />
            <div className="h-3 bg-slate-850 rounded w-full" />
            <div className="h-3 bg-slate-850 rounded w-full" />
            <div className="h-3 bg-slate-850 rounded w-4/5" />
          </div>
        ) : error ? (
          <div className="text-center p-3 space-y-2">
            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
            <p className="text-xs text-rose-350">{error}</p>
            <button 
              onClick={handleSaveGoal}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold underline cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : actionPlan ? (
          <div className="space-y-1 text-left">
            {success && (
              <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold mb-3 border-b border-emerald-500/10 pb-2">
                <CheckCircle className="w-3.5 h-3.5" />
                Target Saved & Action Plan Updated
              </div>
            )}
            {renderPlan(actionPlan)}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <span className="text-2xl mb-1">📋</span>
            <p className="text-xs text-slate-500 font-medium">Select a goal and click the button to generate a custom 3-step reduction plan.</p>
          </div>
        )}
      </div>
    </div>
  );
}

GoalSetter.propTypes = {
  reductionTarget: PropTypes.number.isRequired,
  setReductionTarget: PropTypes.func.isRequired,
  actionPlan: PropTypes.string.isRequired,
  setActionPlan: PropTypes.func.isRequired,
  weeklyTotals: PropTypes.shape({
    total: PropTypes.number.isRequired
  }).isRequired
};
