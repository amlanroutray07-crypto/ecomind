import React from 'react';
import PropTypes from 'prop-types';
import { Trash2, Calendar, Car, Utensils, Home, ShoppingBag, RotateCcw } from 'lucide-react';
import { formatKg, formatDate } from '../../utils/formatters';

const CATEGORY_ICONS = {
  transport: { icon: Car, bg: 'bg-sky-950/50 border-sky-500/20 text-sky-400' },
  food: { icon: Utensils, bg: 'bg-emerald-950/50 border-emerald-500/20 text-emerald-400' },
  home: { icon: Home, bg: 'bg-amber-950/50 border-amber-500/20 text-amber-400' },
  shopping: { icon: ShoppingBag, bg: 'bg-purple-950/50 border-purple-500/20 text-purple-400' }
};

export default function EntryHistory({ logs, onDeleteLog, onClearLogs, onResetToMock }) {
  return (
    <div className="glass-panel card-3d shine-effect rounded-3xl p-4 sm:p-6 flex flex-col h-[500px] transition-all duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-100">Activity History</h3>
          <p className="text-sm text-slate-400">{logs.length} total entries recorded</p>
        </div>

        <div className="flex gap-2">
          {logs.length > 0 ? (
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to clear all logged activities?')) {
                  onClearLogs();
                }
              }}
              className="text-xs px-3 py-2 border border-slate-800 hover:border-rose-500/30 text-slate-400 hover:text-rose-400 rounded-lg transition-colors cursor-pointer focus:outline-none focus:ring-1 focus:ring-rose-500"
            >
              Clear All
            </button>
          ) : (
            <button
              onClick={onResetToMock}
              className="text-xs px-3 py-2 border border-slate-800 hover:border-emerald-500/30 text-slate-400 hover:text-emerald-400 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Load Demo Data
            </button>
          )}
        </div>
      </div>

      {/* Log List */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-3">
        {logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4 sm:p-6 border border-dashed border-slate-800 rounded-xl">
            <Calendar className="w-10 h-10 text-slate-600 mb-2" />
            <p className="text-slate-400 font-medium">No activity entries found</p>
            <p className="text-xs text-slate-500 mt-1 max-w-[200px]">
              Use the logger above to log travel, diet, home energy, or shopping.
            </p>
            <button
              onClick={onResetToMock}
              className="mt-4 text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Load Demo Data
            </button>
          </div>
        ) : (
          logs.map((log) => {
            const config = CATEGORY_ICONS[log.category] || { icon: Calendar, bg: 'bg-slate-950 text-slate-400 border-slate-800' };
            const Icon = config.icon;

            return (
              <div
                key={log.id}
                className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-900 rounded-xl hover:border-slate-800 transition-all duration-200"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`p-2.5 border rounded-lg shrink-0 ${config.bg}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-200 truncate">{log.activityLabel}</p>
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5 text-xs text-slate-500">
                      <span className="capitalize shrink-0">{log.category}</span>
                      <span className="shrink-0">•</span>
                      <span className="shrink-0">{log.value} units</span>
                      <span className="shrink-0">•</span>
                      <span className="shrink-0 whitespace-nowrap">{formatDate(log.timestamp)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-display font-bold text-sm text-slate-300">
                    {formatKg(log.emissions)}
                  </span>
                  <button
                    onClick={() => onDeleteLog(log.id)}
                    aria-label={`Delete ${log.activityLabel} entry`}
                    className="p-1.5 text-slate-600 hover:text-rose-400 hover:bg-rose-950/20 rounded-lg transition-colors cursor-pointer focus:outline-none focus:ring-1 focus:ring-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

EntryHistory.propTypes = {
  logs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      timestamp: PropTypes.string.isRequired,
      category: PropTypes.string.isRequired,
      activity: PropTypes.string.isRequired,
      value: PropTypes.number.isRequired,
      emissions: PropTypes.number.isRequired,
      activityLabel: PropTypes.string.isRequired
    })
  ).isRequired,
  onDeleteLog: PropTypes.func.isRequired,
  onClearLogs: PropTypes.func.isRequired,
  onResetToMock: PropTypes.func.isRequired
};
