/**
 * Formats carbon emissions in kg CO2e.
 * @param {number} val 
 * @returns {string}
 */
export function formatKg(val) {
  const num = parseFloat(val);
  if (isNaN(num)) return '0.0 kg CO₂e';
  return `${num.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg CO₂e`;
}

/**
 * Formats ISO date or timestamp into a readable date string.
 * @param {string|number} dateStr 
 * @returns {string}
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';
  
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Returns color tokens depending on the weekly carbon emissions score.
 * Green (< 50 kg CO₂e), Amber (50 - 90 kg CO₂e), Red (> 90 kg CO₂e)
 * @param {number} score 
 * @returns {{
 *   bg: string,
 *   text: string,
 *   border: string,
 *   fill: string,
 *   accent: string,
 *   label: string
 * }}
 */
export function getColorByScore(score) {
  if (score < 50) {
    return {
      bg: 'bg-emerald-950/40',
      text: 'text-emerald-400',
      border: 'border-emerald-500/30',
      fill: '#10b981',
      accent: 'emerald',
      label: 'Optimal (Low Carbon)'
    };
  } else if (score <= 90) {
    return {
      bg: 'bg-amber-950/40',
      text: 'text-amber-400',
      border: 'border-amber-500/30',
      fill: '#f59e0b',
      accent: 'amber',
      label: 'Warning (Moderate Carbon)'
    };
  } else {
    return {
      bg: 'bg-rose-950/40',
      text: 'text-rose-400',
      border: 'border-rose-500/30',
      fill: '#f43f5e',
      accent: 'rose',
      label: 'Critical (High Carbon)'
    };
  }
}
