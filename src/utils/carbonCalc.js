import { emissionFactors } from '../data/emissionFactors';

/**
 * Calculates carbon emissions in kg CO2e for a given activity and quantity.
 * @param {string} category 
 * @param {string} activity 
 * @param {number} value 
 * @returns {number}
 */
export function calculateActivityEmissions(category, activity, value) {
  const numValue = parseFloat(value);
  if (isNaN(numValue) || numValue < 0) return 0;

  const factors = emissionFactors[category];
  if (!factors) return 0;

  const factor = factors[activity];
  if (factor === undefined) return 0;

  return numValue * factor;
}

/**
 * Get date strings (YYYY-MM-DD) for the past N days, including today.
 * @param {number} numDays 
 * @param {Date} [endDate]
 * @returns {string[]}
 */
export function getPastNDays(numDays = 7, endDate = new Date()) {
  const dates = [];
  for (let i = numDays - 1; i >= 0; i--) {
    const d = new Date(endDate);
    d.setDate(endDate.getDate() - i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    dates.push(`${year}-${month}-${day}`);
  }
  return dates;
}

/**
 * Parse an ISO date string or timestamp into a local date string (YYYY-MM-DD).
 * @param {string|number} timestamp 
 * @returns {string}
 */
export function getLocalDateString(timestamp) {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Groups logs by date and returns daily totals for the past 7 days.
 * @param {Array} logs 
 * @returns {Array<{date: string, transport: number, food: number, home: number, shopping: number, total: number}>}
 */
export function getWeeklyTrendData(logs) {
  const past7Days = getPastNDays(7);
  const dataMap = {};
  
  past7Days.forEach(date => {
    dataMap[date] = {
      date,
      transport: 0,
      food: 0,
      home: 0,
      shopping: 0,
      total: 0
    };
  });

  logs.forEach(log => {
    const logDate = getLocalDateString(log.timestamp);
    if (dataMap[logDate]) {
      const emissions = parseFloat(log.emissions) || 0;
      dataMap[logDate][log.category] += emissions;
      dataMap[logDate].total += emissions;
    }
  });

  return past7Days.map(date => ({
    ...dataMap[date],
    // Optional: round to 2 decimal places for clean display/charting
    transport: Math.round(dataMap[date].transport * 100) / 100,
    food: Math.round(dataMap[date].food * 100) / 100,
    home: Math.round(dataMap[date].home * 100) / 100,
    shopping: Math.round(dataMap[date].shopping * 100) / 100,
    total: Math.round(dataMap[date].total * 100) / 100
  }));
}

/**
 * Calculates totals for each category over a given time frame (default: rolling 7 days).
 * @param {Array} logs 
 * @param {number} days 
 * @returns {{transport: number, food: number, home: number, shopping: number, total: number}}
 */
export function getCategoryTotalsForDays(logs, days = 7) {
  const pastDays = getPastNDays(days);
  const totals = {
    transport: 0,
    food: 0,
    home: 0,
    shopping: 0,
    total: 0
  };

  logs.forEach(log => {
    const logDate = getLocalDateString(log.timestamp);
    if (pastDays.includes(logDate)) {
      const emissions = parseFloat(log.emissions) || 0;
      if (totals[log.category] !== undefined) {
        totals[log.category] += emissions;
        totals.total += emissions;
      }
    }
  });

  // Round values
  Object.keys(totals).forEach(k => {
    totals[k] = Math.round(totals[k] * 100) / 100;
  });

  return totals;
}

/**
 * Calculates current consecutive daily logging streak.
 * The streak remains active if the user has logged today or yesterday.
 * @param {Array} logs 
 * @returns {number}
 */
export function calculateStreak(logs) {
  if (!logs || logs.length === 0) return 0;

  // Extract all unique dates user has logged, sorted from most recent to oldest
  const loggedDates = Array.from(
    new Set(logs.map(log => getLocalDateString(log.timestamp)))
  ).sort((a, b) => new Date(b) - new Date(a));

  if (loggedDates.length === 0) return 0;

  const todayStr = getLocalDateString(new Date());
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);

  // If the user hasn't logged today OR yesterday, the streak is broken (0)
  const mostRecentLog = loggedDates[0];
  if (mostRecentLog !== todayStr && mostRecentLog !== yesterdayStr) {
    return 0;
  }

  let streak = 0;
  let currentDateToCheck = new Date(mostRecentLog);

  for (let i = 0; i < loggedDates.length; i++) {
    const expectedStr = getLocalDateString(currentDateToCheck);
    
    // Check if the current log date matches our expected date
    if (loggedDates.includes(expectedStr)) {
      streak++;
      // Move back one day for next check
      currentDateToCheck.setDate(currentDateToCheck.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}
