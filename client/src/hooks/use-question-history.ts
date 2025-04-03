import { useState, useEffect } from 'react';

export interface QuestionHistoryItem {
  id: string;
  question: string;
  timestamp: number;
  topic?: string;
  response: any;
}

export function useQuestionHistory() {
  const [history, setHistory] = useState<QuestionHistoryItem[]>([]);

  // Load history from localStorage on initial mount
  useEffect(() => {
    const storedHistory = localStorage.getItem('questionHistory');
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory));
      } catch (e) {
        console.error('Error parsing question history from localStorage', e);
        // Initialize with empty array if there's an error
        setHistory([]);
      }
    }
  }, []);

  // Save new question to history
  const addQuestion = (item: Omit<QuestionHistoryItem, 'id' | 'timestamp'>) => {
    const newItem: QuestionHistoryItem = {
      ...item,
      id: `q_${Date.now()}`,
      timestamp: Date.now()
    };

    const updatedHistory = [newItem, ...history].slice(0, 50); // Keep only the most recent 50 questions
    setHistory(updatedHistory);
    localStorage.setItem('questionHistory', JSON.stringify(updatedHistory));
    return newItem;
  };

  // Clear all history
  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('questionHistory');
  };

  return {
    history,
    addQuestion,
    clearHistory
  };
}