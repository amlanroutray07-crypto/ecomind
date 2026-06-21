import React from 'react';
import PropTypes from 'prop-types';
import { ShieldCheck, AlertTriangle, Flame, Info } from 'lucide-react';
import { formatKg, getColorByScore } from '../../utils/formatters';

export default function CarbonScore({ weeklyTotal }) {
  const colorConfig = getColorByScore(weeklyTotal);
  const globalAverage = 70; // 70 kg CO2e
  
  // Calculate comparison to global average
  const diffVal = Math.abs(weeklyTotal - globalAverage);
  const percentDiff = Math.round((diffVal / globalAverage) * 100);
  const isAboveAverage = weeklyTotal > globalAverage;

  // Render appropriate score status icon
  const getStatusIcon = () => {
    if (weeklyTotal < 50) {
      return <ShieldCheck className="w-6 h-6 text-emerald-400" />;
    } else if (weeklyTotal <= 90) {
      return <AlertTriangle className="w-6 h-6 text-amber-400" />;
    } else {
      return <Flame className="w-6 h-6 text-rose-400" />;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {/* Primary Score Card */}
      <div className={`col-span-1 md:col-span-2 glass-panel card-3d shine-effect animate-float rounded-3xl p-4 sm:p-6 md:p-8 flex flex-col justify-between transition-all duration-500 ${colorConfig.bg} ${colorConfig.border}`}>
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-display font-bold text-slate-100 text-lg">Weekly Carbon Footprint</h3>
            <p className="text-xs text-slate-400 mt-0.5">Rolling 7-day total emissions</p>
          </div>
          <div className="p-2 bg-slate-950/40 rounded-xl">
            {getStatusIcon()}
          </div>
        </div>

        <div className="my-6">
          <span className="font-display font-extrabold text-4xl sm:text-5xl text-slate-150 block tracking-tight">
            {weeklyTotal.toFixed(1)}
            <span className="text-sm sm:text-base font-normal text-slate-400 ml-2">kg CO₂e</span>
          </span>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mt-3 bg-slate-950/40 border border-slate-800/50 ${colorConfig.text}`}>
            {colorConfig.label}
          </span>
        </div>

        <div className="border-t border-slate-800/50 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            {isAboveAverage ? (
              <span>
                You are <strong className="text-rose-400 font-bold">{percentDiff}% above</strong> the global weekly average of {globalAverage} kg.
              </span>
            ) : (
              <span>
                You are <strong className="text-emerald-400 font-bold">{percentDiff}% below</strong> the global weekly average of {globalAverage} kg.
              </span>
            )}
          </p>
          <div className="h-2 w-32 bg-slate-800 rounded-full overflow-hidden shrink-0">
            <div 
              className={`h-full rounded-full transition-all duration-500`}
              style={{ 
                width: `${Math.min(100, (weeklyTotal / globalAverage) * 100)}%`,
                backgroundColor: colorConfig.fill 
              }}
            />
          </div>
        </div>
      </div>

      {/* Info Card */}
      <div className="glass-panel card-3d rounded-3xl p-4 sm:p-6 flex flex-col justify-between transition-all duration-500" style={{ animationDelay: '0.5s' }}>
        <div className="flex gap-2 items-center text-slate-400 font-display font-medium text-sm">
          <Info className="w-4.5 h-4.5 text-emerald-400" />
          <span>About Global Targets</span>
        </div>
        
        <div className="my-4 space-y-3">
          <p className="text-xs text-slate-300 leading-relaxed">
            The World Bank records average weekly carbon footprints at <strong className="text-slate-100">70 kg CO₂e</strong> per capita.
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">
            To achieve the Paris Agreement 1.5°C target, global average footprints must decline below <strong className="text-slate-100">30 kg CO₂e/week</strong> by 2030.
          </p>
        </div>

        <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl text-[11px] text-slate-500 font-mono">
          Thresholds:<br/>
          🟢 &lt;50 kg/wk | 🟡 50-90 kg/wk | 🔴 &gt;90 kg/wk
        </div>
      </div>
    </div>
  );
}

CarbonScore.propTypes = {
  weeklyTotal: PropTypes.number.isRequired,
};
