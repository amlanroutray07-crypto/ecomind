import React from 'react';
import PropTypes from 'prop-types';
import { Award, Info, AlertOctagon } from 'lucide-react';
import { formatKg } from '../../utils/formatters';

export default function ProgressBar({ weeklyTotal, goalTargetLimit, progressPercentage }) {
  const isGoalAchieved = weeklyTotal <= goalTargetLimit;
  
  // Calculate width percent for progress display (capped at 100)
  const barWidth = Math.min(100, progressPercentage);

  return (
    <div className="glass-panel card-3d shine-effect animate-float rounded-3xl p-4 sm:p-6 flex flex-col justify-between h-full transition-all duration-500">
      <div>
        <div className="flex justify-between items-start mb-4">
          <div>
            <h4 className="font-display font-semibold text-slate-100 text-base">Carbon Goal Tracker</h4>
            <p className="text-xs text-slate-400 mt-0.5">Your target footprint limit this week</p>
          </div>

          <span className={`p-2 rounded-xl shrink-0 ${
            isGoalAchieved 
              ? 'bg-emerald-950/40 border border-emerald-500/20 text-emerald-400' 
              : 'bg-rose-950/40 border border-rose-500/20 text-rose-400'
          }`}>
            {isGoalAchieved ? <Award className="w-5 h-5" /> : <AlertOctagon className="w-5 h-5 animate-bounce" />}
          </span>
        </div>

        {/* Goals Info Row */}
        <div className="grid grid-cols-2 gap-4 my-4 p-3 bg-slate-950 border border-slate-900 rounded-xl text-center">
          <div>
            <span className="block text-[10px] text-slate-500 uppercase font-mono">Current Total</span>
            <span className="font-display font-bold text-slate-200 text-base sm:text-lg">{weeklyTotal.toFixed(1)} kg</span>
          </div>
          <div className="border-l border-slate-850">
            <span className="block text-[10px] text-slate-500 uppercase font-mono">Target Limit</span>
            <span className="font-display font-bold text-emerald-400 text-base sm:text-lg">{goalTargetLimit.toFixed(1)} kg</span>
          </div>
        </div>
      </div>

      <div className="space-y-3 mt-4">
        {/* Progress Bar Label */}
        <div className="flex justify-between text-xs font-semibold text-slate-350">
          <span>Goal Status:</span>
          <span className={isGoalAchieved ? 'text-emerald-400' : 'text-rose-400'}>
            {progressPercentage}% of Limit {isGoalAchieved ? '(Safe)' : '(Exceeded)'}
          </span>
        </div>

        {/* Outer Bar */}
        <div 
          className="h-4 bg-slate-950 rounded-full border border-slate-800/80 p-0.5 overflow-hidden w-full relative"
          role="progressbar"
          aria-valuenow={Math.round(weeklyTotal)}
          aria-valuemin={0}
          aria-valuemax={Math.round(goalTargetLimit)}
          aria-label="Weekly carbon emissions goal progress"
        >
          {/* Inner Bar */}
          <div 
            className={`h-full rounded-full transition-all duration-500`}
            style={{ 
              width: `${barWidth}%`,
              backgroundColor: isGoalAchieved ? '#10b981' : '#f43f5e'
            }}
          />
        </div>

        {/* Status Prompt */}
        <div className="flex gap-1.5 items-start mt-2">
          <Info className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
          <p className="text-[10px] text-slate-500 leading-normal">
            {isGoalAchieved 
              ? 'Great! Your current emissions are safely within your target limit. Keep using sustainable transit and meals to secure this goal.' 
              : 'Attention! Your emissions have exceeded your custom limit. Read the Action Plan to identify quick cutback strategies.'}
          </p>
        </div>
      </div>
    </div>
  );
}

ProgressBar.propTypes = {
  weeklyTotal: PropTypes.number.isRequired,
  goalTargetLimit: PropTypes.number.isRequired,
  progressPercentage: PropTypes.number.isRequired
};
