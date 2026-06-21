import React from 'react';
import PropTypes from 'prop-types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { formatDate } from '../../utils/formatters';

const COLORS = {
  transport: '#38bdf8', // sky-400
  food: '#10b981',      // emerald-500
  home: '#f59e0b',      // amber-500
  shopping: '#c084fc'   // purple-400
};

const CATEGORY_LABELS = {
  transport: 'Transport',
  food: 'Food & Diet',
  home: 'Home Energy',
  shopping: 'Shopping'
};

// Custom tooltip renderer for daily bar chart
function CustomBarTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const total = payload.reduce((sum, entry) => sum + (parseFloat(entry.value) || 0), 0);
    return (
      <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl shadow-xl text-xs space-y-1.5 font-sans">
        <p className="font-semibold text-slate-200">{formatDate(label)}</p>
        <div className="space-y-1">
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                {CATEGORY_LABELS[entry.name]}:
              </span>
              <span className="font-mono text-slate-200 font-bold">{entry.value.toFixed(2)} kg</span>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-850 pt-1.5 flex items-center justify-between font-semibold text-slate-200">
          <span>Total:</span>
          <span>{total.toFixed(2)} kg CO₂e</span>
        </div>
      </div>
    );
  }
  return null;
}

// Custom tooltip renderer for breakdown donut chart
function CustomPieTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl shadow-xl text-xs font-sans">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: data.color }} />
          <span className="font-semibold text-slate-200">{data.name}:</span>
          <span className="font-mono text-slate-200 font-bold">{data.value.toFixed(1)} kg ({data.percentage}%)</span>
        </div>
      </div>
    );
  }
  return null;
}

export default function WeeklyChart({ trendData, categoryTotals }) {
  // Format the date label for the charts
  const barChartData = trendData.map(d => ({
    ...d,
    // Just short label for X-Axis (e.g. "Jun 8" or "Mon")
    dateLabel: new Date(d.date).toLocaleDateString(undefined, { weekday: 'short' })
  }));

  // Parse category totals into Donut Data
  const pieData = Object.entries(categoryTotals)
    .filter(([key, val]) => key !== 'total' && val > 0)
    .map(([key, val]) => {
      const percentage = categoryTotals.total > 0 
        ? Math.round((val / categoryTotals.total) * 100) 
        : 0;
      return {
        name: CATEGORY_LABELS[key],
        value: val,
        percentage,
        color: COLORS[key]
      };
    });

  const isPieDataEmpty = pieData.length === 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      {/* 7-day stacked bar chart */}
      <div className="lg:col-span-2 glass-panel card-3d rounded-3xl p-4 sm:p-6 flex flex-col justify-between transition-all duration-500">
        <div>
          <h4 className="font-display font-semibold text-slate-100 text-base">Carbon Trend (Past 7 Days)</h4>
          <p className="text-xs text-slate-400 mt-0.5">Daily emissions split by logged category</p>
        </div>

        <div className="h-[300px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <BarChart 
              data={barChartData} 
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
              <XAxis 
                dataKey="dateLabel" 
                stroke="#6b7280" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false} 
              />
              <YAxis 
                stroke="#6b7280" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false}
                label={{ value: 'kg CO₂e', angle: -90, position: 'insideLeft', offset: 10, fill: '#6b7280', fontSize: 11 }} 
              />
              <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(31, 41, 55, 0.4)' }} />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconType="circle" 
                iconSize={8}
                formatter={(value) => <span className="text-xs text-slate-400 font-medium">{value}</span>}
              />
              <Bar dataKey="transport" name="transport" stackId="a" fill={COLORS.transport} radius={[0, 0, 0, 0]} />
              <Bar dataKey="food" name="food" stackId="a" fill={COLORS.food} radius={[0, 0, 0, 0]} />
              <Bar dataKey="home" name="home" stackId="a" fill={COLORS.home} radius={[0, 0, 0, 0]} />
              <Bar dataKey="shopping" name="shopping" stackId="a" fill={COLORS.shopping} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Donut chart for category distribution */}
      <div className="glass-panel card-3d rounded-3xl p-4 sm:p-6 flex flex-col justify-between transition-all duration-500">
        <div>
          <h4 className="font-display font-semibold text-slate-100 text-base">Carbon Allocation</h4>
          <p className="text-xs text-slate-400 mt-0.5">Emissions distribution over 7 days</p>
        </div>

        <div className="h-[230px] w-full flex items-center justify-center relative mt-4">
          {isPieDataEmpty ? (
            <div className="text-center p-4">
              <span className="text-3xl">📊</span>
              <p className="text-xs text-slate-500 mt-2 font-medium">No emissions logged yet for this week</p>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <PieChart>
                  <Tooltip content={<CustomPieTooltip />} />
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              
              {/* Inner Donut Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total</span>
                <span className="text-2xl font-extrabold font-display text-slate-100">{categoryTotals.total.toFixed(0)}</span>
                <span className="text-[10px] text-slate-500 font-semibold">kg CO₂e</span>
              </div>
            </>
          )}
        </div>

        {/* Donut Legend */}
        {!isPieDataEmpty && (
          <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-800/40">
            {pieData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-left">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-300 truncate">{item.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono">{item.percentage}% ({item.value.toFixed(0)}kg)</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

WeeklyChart.propTypes = {
  trendData: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.string.isRequired,
      transport: PropTypes.number.isRequired,
      food: PropTypes.number.isRequired,
      home: PropTypes.number.isRequired,
      shopping: PropTypes.number.isRequired,
      total: PropTypes.number.isRequired
    })
  ).isRequired,
  categoryTotals: PropTypes.shape({
    transport: PropTypes.number.isRequired,
    food: PropTypes.number.isRequired,
    home: PropTypes.number.isRequired,
    shopping: PropTypes.number.isRequired,
    total: PropTypes.number.isRequired
  }).isRequired
};
