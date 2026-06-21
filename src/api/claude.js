/**
 * Simple input sanitization to strip HTML and limit text size.
 * @param {string} text 
 * @returns {string}
 */
export function sanitizeInput(text) {
  if (!text) return '';
  // Strip HTML tags
  let clean = text.replace(/<\/?[^>]+(>|$)/g, "");
  // Limit character length to prevent buffer overflow/injection bloat
  if (clean.length > 500) {
    clean = clean.substring(0, 500) + '...';
  }
  return clean.trim();
}

/**
 * Sleep helper for retry delays.
 * @param {number} ms 
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Calls OpenRouter API chat completions.
 * Falls back to mock responses if no API key is configured.
 * @param {Array<{role: string, content: string, reasoning_details?: any}>} messages 
 * @param {object} carbonContext - Current carbon statistics to feed the system prompt
 * @param {string} [activeModel] - The model identifier to use
 * @returns {Promise<{content: string, reasoning: string, reasoning_details?: any}>}
 */
export async function fetchAIResponse(messages, carbonContext, activeModel) {
  const openRouterKey = import.meta.env.VITE_OPENROUTER_API_KEY;
  const anthropicKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  
  const weeklyScore = carbonContext.weeklyTotal || 0;
  const breakdownStr = Object.entries(carbonContext.categoryTotals || {})
    .map(([cat, val]) => `${cat}: ${val} kg CO₂e`)
    .join(', ');

  const systemPrompt = `You are EcoMind, a friendly carbon footprint advisor. 
The user's current weekly carbon footprint is ${weeklyScore} kg CO₂e. 
The global average is 70 kg CO₂e/week. Give specific, actionable advice. Be encouraging. 
Reference their actual tracked data when suggesting improvements.
Their current breakdown is: ${breakdownStr}.
Include bullet points or markdown headings when appropriate to make suggestions readable. Keep responses focused, friendly and under 3 paragraphs.`;

  const systemMessage = {
    role: 'system',
    content: systemPrompt
  };

  // If no API key is present, fallback to local mock generation
  if (!openRouterKey && !anthropicKey) {
    console.warn("No API key configured. Falling back to local Mock AI advisor.");
    const mockContent = await generateMockAIResponse(messages, weeklyScore, carbonContext.categoryTotals);
    return { content: mockContent, reasoning: 'Mock thinking process...', reasoning_details: null };
  }

  // If Anthropic API key is available and OpenRouter API key is not, use Anthropic directly
  // Note: Direct Anthropic calls use a Vite dev proxy and won't work in production due to CORS
  if (anthropicKey && !openRouterKey) {
    if (!import.meta.env.DEV) {
      console.warn("Direct Anthropic API calls require a backend proxy in production. Falling back to mock response.");
      const mockContent = await generateMockAIResponse(messages, weeklyScore, carbonContext.categoryTotals);
      return { 
        content: mockContent + `\n\n*(Note: Configure VITE_OPENROUTER_API_KEY for production AI responses)*`, 
        reasoning: '', 
        reasoning_details: null 
      };
    }
    try {
      return await makeAnthropicCall(anthropicKey, messages, systemPrompt);
    } catch (error) {
      console.error("Direct Anthropic API call failed:", error);
      throw error;
    }
  }

  // Otherwise, use OpenRouter
  const apiKey = openRouterKey || anthropicKey;
  
  const apiMessages = [
    systemMessage, 
    ...messages.map(m => {
      const msgObj = {
        role: m.role,
        content: sanitizeInput(m.content)
      };
      if (m.reasoning_details) {
        msgObj.reasoning_details = m.reasoning_details;
      }
      return msgObj;
    })
  ];

  const defaultModel = import.meta.env.VITE_OPENROUTER_MODEL || 'google/gemma-4-31b-it:free';
  const modelToUse = activeModel || defaultModel;

  // Fallback chain of free models to try
  const fallbackModels = [
    'google/gemma-4-31b-it:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'liquid/lfm-2.5-1.2b-thinking:free',
  ].filter(m => m !== modelToUse);

  try {
    return await makeOpenRouterCall(apiKey, modelToUse, apiMessages);
  } catch (error) {
    console.warn(`Primary model ${modelToUse} failed: ${error.message}. Trying fallback models...`);
    
    // Try each fallback model
    for (const fallbackModel of fallbackModels) {
      try {
        const fallbackResult = await makeOpenRouterCall(apiKey, fallbackModel, apiMessages);
        return {
          content: fallbackResult.content + `\n\n*(Note: EcoMind auto-switched to ${fallbackModel.split('/').pop()} because the selected model was unavailable)*`,
          reasoning: fallbackResult.reasoning,
          reasoning_details: fallbackResult.reasoning_details
        };
      } catch (fallbackError) {
        console.warn(`Fallback model ${fallbackModel} also failed: ${fallbackError.message}`);
        continue;
      }
    }

    // All models failed — fall back to mock
    console.warn("All API models failed. Falling back to mock response.");
    const mockContent = await generateMockAIResponse(messages, weeklyScore, carbonContext.categoryTotals);
    return { 
      content: mockContent + `\n\n*(Note: AI service temporarily unavailable. Showing demo response.)*`, 
      reasoning: '', 
      reasoning_details: null 
    };
  }
}

/**
 * Helper function to perform the HTTP request to Anthropic Messages API.
 */
async function makeAnthropicCall(apiKey, messages, systemPrompt) {
  const isDev = import.meta.env.DEV;
  const baseUrl = isDev ? '/api/anthropic' : 'https://api.anthropic.com';

  const anthropicMessages = messages
    .filter(m => m.role !== 'system')
    .map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: sanitizeInput(m.content)
    }));

  const requestBody = {
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 800,
    system: systemPrompt,
    messages: anthropicMessages,
    temperature: 0.7
  };

  const response = await fetch(`${baseUrl}/v1/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    const errMsg = errData.error?.message || `HTTP ${response.status} Error`;
    throw new Error(errMsg);
  }

  const data = await response.json();
  const content = data.content?.[0]?.text;
  if (!content) {
    throw new Error("Empty response returned from Anthropic.");
  }

  return {
    content,
    reasoning: '',
    reasoning_details: null
  };
}

/**
 * Helper function to perform the HTTP request to OpenRouter with retry logic.
 * Retries up to 3 times on 429 (rate limit) errors with exponential backoff.
 */
async function makeOpenRouterCall(apiKey, model, messages, maxRetries = 2) {
  // Check if it is a reasoning model to enable the reasoning parameter
  const isReasoningModel = model.includes('thinking') || model.includes('minimax');
  const requestBody = {
    model: model,
    messages: messages,
    temperature: 0.7,
    max_tokens: 800
  };

  if (isReasoningModel) {
    requestBody.reasoning = {
      effort: 'medium'
    };
  }

  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (attempt > 0) {
      // Exponential backoff: 2s, 4s
      const delay = Math.pow(2, attempt) * 1000;
      console.log(`Retry attempt ${attempt} for ${model} after ${delay}ms delay...`);
      await sleep(delay);
    }

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://github.com/google-antigravity/ecomind',
          'X-Title': 'EcoMind Carbon Tracker'
        },
        body: JSON.stringify(requestBody)
      });

      // Handle rate limiting with retry
      if (response.status === 429) {
        const retryAfter = response.headers.get('retry-after');
        const waitTime = retryAfter ? parseInt(retryAfter, 10) * 1000 : Math.pow(2, attempt + 1) * 1000;
        console.warn(`Rate limited (429) on attempt ${attempt + 1}. Waiting ${waitTime}ms...`);
        lastError = new Error(`Rate limited (429). Model: ${model}`);
        if (attempt < maxRetries) {
          await sleep(waitTime);
          continue;
        }
        throw lastError;
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const errMsg = errData.error?.message || `HTTP ${response.status} Error`;
        throw new Error(errMsg);
      }

      const data = await response.json();
      const choice = data.choices?.[0];
      const content = choice?.message?.content;
      if (!content) {
        throw new Error("Empty response returned from the language model.");
      }

      return {
        content,
        reasoning: choice?.message?.reasoning || '',
        reasoning_details: choice?.message?.reasoning_details || null
      };
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries && (error.message.includes('429') || error.message.includes('rate'))) {
        continue;
      }
      throw error;
    }
  }

  throw lastError;
}



/**
 * Local AI simulation for sandbox testing or when key is not defined.
 */
function generateMockAIResponse(messages, weeklyScore, categoryTotals) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lastUserMsg = messages[messages.length - 1]?.content.toLowerCase() || '';

      // Determine biggest category
      let maxCat = 'transport';
      let maxVal = 0;
      Object.entries(categoryTotals || {}).forEach(([cat, val]) => {
        if (cat !== 'total' && val > maxVal) {
          maxVal = val;
          maxCat = cat;
        }
      });

      let responseText = '';

      if (lastUserMsg.includes('transport') || lastUserMsg.includes('car') || lastUserMsg.includes('flight')) {
        responseText = `### 🚗 Reducing Transport Emissions
Your transport emissions currently represent a substantial chunk of your footprint. Here are three quick actions:
1. **Combine Trips**: Plan errands together to reduce single-occupancy driving.
2. **Transit & Active Travel**: Swap 2 car journeys per week for bus, train, or cycling. 
3. **Flight Offsets**: For long flights, consider rail alternatives where possible, or support verified carbon removal projects.`;
      } else if (lastUserMsg.includes('biggest') || lastUserMsg.includes('category') || lastUserMsg.includes('breakdown')) {
        responseText = `### 📊 Your Carbon Profile
Looking at your logged history, your highest emission category is **${maxCat.toUpperCase()}** (${maxVal} kg CO₂e). 
Compared to the global average of **70 kg CO₂e/week**, your current score is **${weeklyScore} kg CO₂e**. 

To make the biggest impact, focus on reducing your **${maxCat}** activities first. Would you like a target-specific plan for that?`;
      } else if (lastUserMsg.includes('7-day') || lastUserMsg.includes('challenge') || lastUserMsg.includes('eco')) {
        responseText = `### 🌱 Your 7-Day Eco Challenge
Here is a customized challenge to reduce your footprint:
* **Day 1**: Eat completely plant-based meals today.
* **Day 2**: Unplug unused electronics and lower your thermostat by 1°C.
* **Day 3**: Walk or cycle for short errands instead of driving.
* **Day 4**: Perform a digital audit: delete old emails and cloud files.
* **Day 5**: No food waste! Eat leftovers and plan meals.
* **Day 6**: Purchase nothing new (except essentials) - practice circular usage.
* **Day 7**: Reflect and review your logs in EcoMind.`;
      } else if (lastUserMsg.includes('compare') || lastUserMsg.includes('average') || lastUserMsg.includes('global')) {
        const diff = Math.abs(weeklyScore - 70);
        const comparison = weeklyScore > 70 
          ? `above the global average by ${diff.toFixed(1)} kg CO₂e. Try to trim down your flights or meat meals to get closer to the limit!` 
          : `well under the global average by ${diff.toFixed(1)} kg CO₂e! Excellent work keeping a sustainable routine.`;
        
        responseText = `### 🌍 Global Carbon Comparison
The global average weekly footprint is **70 kg CO₂e** per person. 
Your weekly score is **${weeklyScore} kg CO₂e**, which is ${comparison}

Keep logging and tweaking your daily routines to lock in your Green Week badge!`;
      } else {
        // General query
        responseText = `### Hello from EcoMind! 
I'm your carbon footprint advisor. Currently, your weekly footprint is **${weeklyScore} kg CO₂e** (compared to the global average of **70 kg**).

Your primary source of emissions is **${maxCat.toUpperCase()}**. 

What would you like to focus on today? You can try clicking one of the suggestions below or ask me about transport, shopping, or food options!`;
      }

      // Add a visual indicator that it is mock response
      responseText += `\n\n*(Demo Mode: Set up VITE_OPENROUTER_API_KEY in .env to use real-time AI response)*`;
      resolve(responseText);
    }, 800);
  });
}
