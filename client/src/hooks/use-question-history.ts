import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useAuth } from '@/hooks/use-auth';

export interface QuestionHistoryItem {
  id: string | number;
  question: string;
  timestamp: number;
  topic?: string | null;
  response: any;
  completeAnswer?: any;
}

export function useQuestionHistory() {
  const { user } = useAuth();
  
  // Fetch history from the API if user is logged in
  const { data: apiHistory = [], isLoading, error } = useQuery({
    queryKey: ['/api/question-history'],
    queryFn: async () => {
      if (!user) return [];
      
      try {
        const response = await fetch('/api/question-history');
        if (!response.ok) {
          console.error('Error response:', response.status, response.statusText);
          throw new Error('Failed to fetch question history');
        }
        
        const data = await response.json();
        
        // Transform data to match our QuestionHistoryItem format
        return data.map((item: any) => ({
          id: item.id,
          question: item.question,
          timestamp: new Date(item.createdAt).getTime(),
          topic: item.topic,
          response: item.aiResponse,
          completeAnswer: item.completeAnswer
        }));
      } catch (error) {
        console.error('Error fetching question history:', error);
        return [];
      }
    },
    enabled: !!user // Only run query if user is logged in
  });
  
  // Use local state as a backup for users who aren't logged in
  const [localHistory, setLocalHistory] = useState<QuestionHistoryItem[]>([]);
  
  // Load local history if user is not logged in
  useEffect(() => {
    if (!user) {
      const storedHistory = localStorage.getItem('questionHistory');
      if (storedHistory) {
        try {
          setLocalHistory(JSON.parse(storedHistory));
        } catch (e) {
          console.error('Error parsing question history from localStorage', e);
          setLocalHistory([]);
        }
      }
    }
  }, [user]);
  
  // Mutation to add a question to history
  const addQuestionMutation = useMutation({
    mutationFn: async (item: Omit<QuestionHistoryItem, 'id' | 'timestamp'>) => {
      if (!user) {
        // If not logged in, store locally
        const newItem: QuestionHistoryItem = {
          ...item,
          id: `q_${Date.now()}`,
          timestamp: Date.now()
        };
        
        const updatedHistory = [newItem, ...localHistory].slice(0, 50);
        setLocalHistory(updatedHistory);
        localStorage.setItem('questionHistory', JSON.stringify(updatedHistory));
        return newItem;
      } else {
        // If logged in, save to API
        const payload = {
          question: item.question,
          topic: item.topic || null,
          aiResponse: item.response,
          completeAnswer: item.completeAnswer || null
        };
        
        const res = await apiRequest('POST', '/api/question-history', payload);
        const savedItem = await res.json();
        
        // Invalidate the query to refresh the history
        queryClient.invalidateQueries({ queryKey: ['/api/question-history'] });
        
        return {
          id: savedItem.id,
          question: savedItem.question,
          timestamp: new Date(savedItem.createdAt).getTime(),
          topic: savedItem.topic,
          response: savedItem.aiResponse,
          completeAnswer: savedItem.completeAnswer
        };
      }
    }
  });
  
  // Add a question to history
  const addQuestion = (item: Omit<QuestionHistoryItem, 'id' | 'timestamp'>) => {
    const result = addQuestionMutation.mutate(item);
    return result;
  };
  
  // Clear history
  const clearHistory = async () => {
    if (!user) {
      // Clear local history
      setLocalHistory([]);
      localStorage.removeItem('questionHistory');
    } else {
      // In a real app, we'd have an API endpoint to clear history
      // For now, we'll just refresh the data
      queryClient.invalidateQueries({ queryKey: ['/api/question-history'] });
    }
  };
  
  // Use API history if user is logged in, otherwise use local history
  const history = user ? apiHistory : localHistory;
  
  return {
    history,
    addQuestion,
    clearHistory,
    isLoading,
    error
  };
}