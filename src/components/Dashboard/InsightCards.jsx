import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { Lightbulb, RotateCw, Car, Utensils, Home, ShoppingBag } from 'lucide-react';
import { fetchAIResponse } from '../../api/claude';

const CATEGORY_ICONS = {
  transport: { icon: Car, text: 'text-sky-400', bg: 'bg-sky-950/40 border-sky-500/20' },
  food: { icon: Utensils, text: 'text-emerald-400', bg: 'bg-emerald-950/40 border-emerald-500/20' },
  home: { icon: Home, text: 'text-amber-400', bg: 'bg-amber-950/40 border-amber-500/20' },
  shopping: { icon: ShoppingBag, text: 'text-purple-400', bg: 'bg-purple-950/40 border-purple-500/20' }
};

const DEFAULT_INSIGHTS = [
  {
    category: 'transport',
    title: 'Swap Commute to Transit',
    description: 'Swapping two weekly car commutes for bus or train transport saves roughly 12.5 kg CO₂e. Try active transit for health and planet!'
  },
  {
    category: 'food',
    title: 'Adopt Plant-Based Meals',
    description: 'A beef meal emits 3.3 kg CO₂e, while a vegan meal is just 0.4 kg. Replacing 3 beef meals a week cuts your food footprint by 8.7 kg CO₂e.'
  },
  {
    category: 'home',
    title: 'Calibrate Appliance Standby',
    description: 'Leaving home electronics on standby adds to "phantom load". Unplugging items can reduce electricity emissions by up to 5%.'
  }
];

export default function InsightCards({ categoryTotals }) {
  const [insights, setInsights] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadInsights = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY || import.meta.env.VITE_ANTHROPIC_API_KEY;

    if (!apiKey) {
      // Simulate API load and return customized static mock insights
      setTimeout(() => {
        const sortedCategories = Object.entries(categoryTotals)
          .filter(([k, _]) => k !== 'total')
          .sort((a, b) => b[1] - a[1]);
        
        const topCategory = sortedCategories[0]?.[0] || 'transport';

        const customInsights = [
          {
            category: topCategory,
            title: `Optimize ${topCategory.charAt(0).toUpperCase() + topCategory.slice(1)} Habits`,
            description: `Since ${topCategory} is your highest emissions source this week (${categoryTotals[topCategory].toFixed(0)} kg CO₂e), focusing your reduction efforts here will yield the largest overall footprint drop.`
          },
          ...DEFAULT_INSIGHTS.filter(ins => ins.category !== topCategory).slice(0, 2)
        ];
        
        setInsights(customInsights);
        setIsLoading(false);
      }, 1000);
      return;
    }

    // Call OpenRouter with specific request for JSON insights
    const promptMessages = [{
      role: 'user',
      content: `The user has the following weekly carbon footprint breakdown:
- Transport: ${categoryTotals.transport.toFixed(1)} kg CO₂e
- Food & Diet: ${categoryTotals.food.toFixed(1)} kg CO₂e
- Home Energy: ${categoryTotals.home.toFixed(1)} kg CO₂e
- Shopping: ${categoryTotals.shopping.toFixed(1)} kg CO₂e
Total emissions: ${categoryTotals.total.toFixed(1)} kg CO₂e.

Please generate exactly 3 highly specific, short, actionable tips (insights) to help this user reduce their footprint.
Return ONLY a valid JSON array matching this structure:
[
  {"title": "Short Title", "description": "1-2 sentence actionable description", "category": "transport|food|home|shopping"}
]`
    }];

    try {
      const apiResult = await fetchAIResponse(promptMessages, {
        weeklyTotal: categoryTotals.total,
        categoryTotals
      });

      // fetchAIResponse returns { content, reasoning, reasoning_details }
      const responseText = typeof apiResult === 'string' ? apiResult : (apiResult?.content || '');

      // Try to parse JSON array from the response. 
      // The model sometimes wraps inside markdown json tags or returns prose.
      let parsedInsights = null;
      try {
        let jsonStr = responseText;
        const jsonMatch = responseText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          jsonStr = jsonMatch[0];
        }
        const parsed = JSON.parse(jsonStr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          parsedInsights = parsed;
        }
      } catch {
        // JSON parse failed — model returned prose, not JSON
        console.info("AI returned prose instead of JSON. Using data-driven fallback insights.");
      }

      if (parsedInsights) {
        setInsights(parsedInsights.slice(0, 3));
      } else {
        // Generate data-driven insights from user's actual data
        const sortedCategories = Object.entries(categoryTotals)
          .filter(([k]) => k !== 'total')
          .sort((a, b) => b[1] - a[1]);
        
        const topCategory = sortedCategories[0]?.[0] || 'transport';
        setInsights([
          {
            category: topCategory,
            title: `Optimize ${topCategory.charAt(0).toUpperCase() + topCategory.slice(1)} Habits`,
            description: `Since ${topCategory} is your highest emissions source this week (${categoryTotals[topCategory].toFixed(0)} kg CO₂e), focusing your reduction efforts here will yield the largest overall footprint drop.`
          },
          ...DEFAULT_INSIGHTS.filter(ins => ins.category !== topCategory).slice(0, 2)
        ]);
      }
    } catch (err) {
      console.error("Failed to fetch insights from API", err);
      // Fail gracefully: show error but allow loading defaults
      setError("Unable to generate live insights. You can retry, or load default suggestions.");
      setInsights(DEFAULT_INSIGHTS);
    } finally {
      setIsLoading(false);
    }
  }, [categoryTotals]);

  useEffect(() => {
    loadInsights();
  }, [categoryTotals.total]); // Reload when weekly total changes

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="font-display font-semibold text-slate-105 text-base flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-emerald-400 animate-pulse" />
            AI-Generated Insights
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">Custom carbon reduction tips for your lifestyle</p>
        </div>

        <button
          onClick={loadInsights}
          disabled={isLoading}
          aria-label="Refresh carbon insights"
          className="cursor-pointer p-2 text-slate-400 hover:text-slate-200 disabled:text-slate-650 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl transition-all focus:outline-none focus:ring-1 focus:ring-emerald-500"
        >
          <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Skeletons on loading */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((num, idx) => (
            <div 
              key={num}
              className={`skeleton-card p-4 sm:p-6 h-[160px] flex flex-col justify-between stagger-${idx + 1} animate-fade-in`}
            >
              <div className="space-y-4 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl skeleton-dark shrink-0" />
                  <div className="h-4 skeleton-dark rounded-full w-2/3" />
                </div>
                <div className="space-y-2.5">
                  <div className="h-2.5 skeleton-dark rounded-full w-full" />
                  <div className="h-2.5 skeleton-dark rounded-full w-5/6" />
                  <div className="h-2.5 skeleton-dark rounded-full w-4/5" />
                </div>
              </div>
              <div className="h-3 skeleton-dark rounded-full w-1/4 mt-2 relative z-10" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {error && (
            <div className="mb-4 p-3.5 bg-rose-950/20 border border-rose-500/30 text-rose-400 rounded-xl text-xs sm:text-sm flex items-center justify-between animate-shake shadow-[0_0_15px_rgba(244,63,94,0.1)]">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                <span>{error}</span>
              </div>
              <button 
                onClick={() => setInsights(DEFAULT_INSIGHTS)}
                className="underline font-semibold cursor-pointer hover:text-rose-300 transition-colors"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {insights.map((item, idx) => {
              const catConfig = CATEGORY_ICONS[item.category] || { icon: Lightbulb, text: 'text-emerald-400', bg: 'bg-emerald-950/40 border-emerald-500/20' };
              const Icon = catConfig.icon;
              
              return (
                <div 
                  key={idx}
                  className="glass-panel card-3d shine-effect rounded-3xl p-4 sm:p-6 flex flex-col justify-between transition-all duration-500"
                  style={{ animationDelay: `${idx * 0.2}s` }}
                >
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`p-2 border rounded-lg ${catConfig.bg} ${catConfig.text}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <h5 className="font-display font-bold text-slate-200 text-sm leading-snug">{item.title}</h5>
                    </div>
                    
                    <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
                  </div>

                  <span className={`inline-block text-[10px] uppercase font-bold tracking-wider mt-4 ${catConfig.text}`}>
                    {item.category}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

InsightCards.propTypes = {
  categoryTotals: PropTypes.shape({
    transport: PropTypes.number.isRequired,
    food: PropTypes.number.isRequired,
    home: PropTypes.number.isRequired,
    shopping: PropTypes.number.isRequired,
    total: PropTypes.number.isRequired
  }).isRequired
};
