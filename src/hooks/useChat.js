import { useState, useCallback, useRef } from 'react';
import { fetchAIResponse } from '../api/claude';

export function useChat(carbonContext) {
  const [activeModel, setActiveModel] = useState(() => {
    return import.meta.env.VITE_OPENROUTER_MODEL || 'google/gemma-4-31b-it:free';
  });

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `### Welcome to EcoMind! 🌿
I am your personal carbon footprint advisor. I can help analyze your habits, recommend reductions, and create custom action plans.

Click a suggestion below or type a message to start!`,
      timestamp: new Date().toISOString()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Store the last message for retry capability
  const lastMessageRef = useRef(null);

  const sendMessage = useCallback(async (text) => {
    if (!text || text.trim() === '') return;

    const userMsg = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };

    lastMessageRef.current = text;
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setError(null);

    // Create a temporary history that includes the new user message
    const currentHistory = [...messages, userMsg];

    try {
      const result = await fetchAIResponse(currentHistory, {
        weeklyTotal: carbonContext.weeklyTotals.total,
        categoryTotals: carbonContext.weeklyTotals
      }, activeModel);

      const assistantMsg = {
        role: 'assistant',
        content: result.content,
        reasoning: result.reasoning,
        reasoning_details: result.reasoning_details,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred while connecting to the AI advisor. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [messages, carbonContext, activeModel]);

  // Retry sending the last user message
  const retryLastMessage = useCallback(async () => {
    if (!lastMessageRef.current) return;
    
    setIsLoading(true);
    setError(null);

    const currentHistory = [...messages];

    try {
      const result = await fetchAIResponse(currentHistory, {
        weeklyTotal: carbonContext.weeklyTotals.total,
        categoryTotals: carbonContext.weeklyTotals
      }, activeModel);

      const assistantMsg = {
        role: 'assistant',
        content: result.content,
        reasoning: result.reasoning,
        reasoning_details: result.reasoning_details,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred during retry. Please check your network or API key configuration.');
    } finally {
      setIsLoading(false);
    }
  }, [messages, carbonContext, activeModel]);

  const clearChat = useCallback(() => {
    setMessages([
      {
        role: 'assistant',
        content: `### Chat Cleared 🌿
I am ready to help. Ask me anything about transport, food, home energy, or shopping carbon footprints.`,
        timestamp: new Date().toISOString()
      }
    ]);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    messages,
    isLoading,
    error,
    activeModel,
    setActiveModel,
    sendMessage,
    retryLastMessage,
    clearChat
  };
}
