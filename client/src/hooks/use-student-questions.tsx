import { useQuery } from "@tanstack/react-query";

export type QuestionHistoryEntry = {
  id: number;
  userId: number;
  question: string;
  topic: string | null;
  aiResponse: any;
  completeAnswer: any;
  createdAt: string | Date;
};

export function useStudentQuestions(studentId: number | null) {
  return useQuery<QuestionHistoryEntry[]>({
    queryKey: ['/api/analytics/student', studentId, 'questions'],
    queryFn: async () => {
      const res = await fetch(`/api/analytics/student/${studentId}/questions`);
      if (!res.ok) throw new Error('Failed to fetch student questions');
      return res.json();
    },
    enabled: studentId !== null,
    retry: false,
  });
}