import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { PlusCircle } from 'lucide-react';
import { formatKg } from '../../utils/formatters';
import { calculateActivityEmissions } from '../../utils/carbonCalc';

const ACTIVITIES_CONFIG = {
  transport: [
    { value: 'carPerKm', label: 'Car Travel (Petrol)', unit: 'km', defaultVal: 10 },
    { value: 'flightPerHour', label: 'Flight', unit: 'hours', defaultVal: 1 },
    { value: 'busPerKm', label: 'Bus Transit', unit: 'km', defaultVal: 5 },
    { value: 'trainPerKm', label: 'Train Transit', unit: 'km', defaultVal: 15 }
  ],
  food: [
    { value: 'meatMeal', label: 'Meat Meal (Beef/Pork)', unit: 'meals', defaultVal: 1 },
    { value: 'chickenMeal', label: 'Chicken/Poultry Meal', unit: 'meals', defaultVal: 1 },
    { value: 'veganMeal', label: 'Vegan/Plant Meal', unit: 'meals', defaultVal: 1 },
    { value: 'foodWasteKg', label: 'Food Waste', unit: 'kg', defaultVal: 0.5 }
  ],
  home: [
    { value: 'electricityPerKwh', label: 'Electricity Usage', unit: 'kWh', defaultVal: 10 },
    { value: 'gasPerKwh', label: 'Gas Heating/Usage', unit: 'kWh', defaultVal: 10 }
  ],
  shopping: [
    { value: 'clothingItem', label: 'New Clothing Purchase', unit: 'items', defaultVal: 1 },
    { value: 'electronicsItem', label: 'New Electronics Purchase', unit: 'items', defaultVal: 1 },
    { value: 'onlineOrder', label: 'Online Shopping Delivery', unit: 'orders', defaultVal: 1 }
  ]
};

export default function ActivityLogger({ category, onAddLog }) {
  const activities = ACTIVITIES_CONFIG[category] || [];
  
  const [selectedActivity, setSelectedActivity] = useState(activities[0]?.value || '');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Reset selected activity when category changes
  useEffect(() => {
    if (activities.length > 0) {
      setSelectedActivity(activities[0].value);
      setValue('');
      setError('');
      setSuccess('');
    }
  }, [category]);

  const currentConfig = activities.find(a => a.value === selectedActivity) || {};
  const currentUnit = currentConfig.unit || '';
  const currentLabel = currentConfig.label || '';

  // Live emission estimate
  const estimatedEmissions = calculateActivityEmissions(category, selectedActivity, value);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const parsedVal = parseFloat(value);
    if (isNaN(parsedVal) || parsedVal <= 0) {
      setError(`Please enter a valid positive number for ${currentUnit}.`);
      return;
    }

    // Add log
    onAddLog(category, selectedActivity, parsedVal, currentLabel);
    
    // Success feedback
    setSuccess(`Logged successfully! +${formatKg(estimatedEmissions)}`);
    setValue('');
    
    // Clear success message after 3 seconds
    setTimeout(() => {
      setSuccess('');
    }, 3000);
  };

  return (
    <div 
      id="activity-logger-panel"
      role="tabpanel"
      aria-labelledby={`category-tab-${category}`}
      className="glass-panel card-3d shine-effect rounded-3xl p-4 sm:p-6 transition-all duration-500"
    >
      <h3 className="font-display text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        Log Daily {category.charAt(0).toUpperCase() + category.slice(1)} Activity
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Activity Selection */}
        <div>
          <label 
            htmlFor="activity-select" 
            className="block text-sm font-medium text-slate-400 mb-1"
          >
            Select Specific Activity
          </label>
          <select
            id="activity-select"
            value={selectedActivity}
            onChange={(e) => {
              setSelectedActivity(e.target.value);
              setError('');
            }}
            className="w-full bg-slate-950 text-slate-200 border border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
          >
            {activities.map(act => (
              <option key={act.value} value={act.value}>{act.label}</option>
            ))}
          </select>
        </div>

        {/* Input Value */}
        <div>
          <label 
            htmlFor="activity-value" 
            className="block text-sm font-medium text-slate-400 mb-1"
          >
            Amount ({currentUnit})
          </label>
          <div className="relative">
            <input
              type="number"
              id="activity-value"
              step="any"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError('');
              }}
              placeholder={`e.g. ${currentConfig.defaultVal}`}
              aria-invalid={!!error}
              aria-describedby={error ? "activity-error-msg" : undefined}
              className="w-full bg-slate-950 text-slate-200 border border-slate-800 rounded-xl pl-4 pr-16 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-sm text-slate-500 font-medium">
              {currentUnit}
            </div>
          </div>
        </div>

        {/* Live Calculation Output */}
        <div 
          className={`p-3 border rounded-xl flex items-center justify-between text-sm transition-all duration-300 h-11 ${
            value && !error && !isNaN(parseFloat(value)) && parseFloat(value) > 0
              ? 'bg-emerald-950/20 border-emerald-500/10 opacity-100'
              : 'bg-transparent border-transparent opacity-0 pointer-events-none select-none'
          }`}
        >
          <span className="text-slate-400 font-medium">Estimated Emissions:</span>
          <span className="text-emerald-400 font-bold font-display">
            {value && !error && !isNaN(parseFloat(value)) && parseFloat(value) > 0 
              ? formatKg(estimatedEmissions) 
              : '0.0 kg CO₂e'}
          </span>
        </div>


        {/* Messages */}
        {error && (
          <div 
            id="activity-error-msg" 
            role="alert" 
            className="p-3 bg-rose-950/40 border border-rose-500/30 text-rose-400 rounded-xl text-sm"
          >
            {error}
          </div>
        )}

        {success && (
          <div 
            role="status" 
            className="p-3 bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 rounded-xl text-sm animate-fade-in"
          >
            {success}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full cursor-pointer bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-semibold rounded-xl py-3 px-4 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 hover:scale-101 active:scale-99 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-emerald-500"
        >
          <PlusCircle className="w-5 h-5" />
          Add Activity Log
        </button>
      </form>
    </div>
  );
}

ActivityLogger.propTypes = {
  category: PropTypes.string.isRequired,
  onAddLog: PropTypes.func.isRequired,
};
