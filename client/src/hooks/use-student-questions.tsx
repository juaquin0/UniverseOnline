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

// Fetch questions for a specific student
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

// Fetch questions for all students in a class
export function useAllStudentQuestions(classId: number | null, studentIds: number[] | undefined, enabled: boolean = true) {
  return useQuery<QuestionHistoryEntry[]>({
    queryKey: ['/api/analytics/class', classId, 'all-questions'],
    queryFn: async () => {
      if (!studentIds || studentIds.length === 0) return [];
      
      // Fetch questions for each student and combine them
      const questionsPromises = studentIds.map(async (studentId) => {
        const res = await fetch(`/api/analytics/student/${studentId}/questions`);
        if (!res.ok) return [];
        const data = await res.json();
        return data as QuestionHistoryEntry[];
      });
      
      const results = await Promise.all(questionsPromises);
      // Flatten the array of arrays
      return results.flat();
    },
    enabled: classId !== null && !!studentIds && studentIds.length > 0 && enabled,
    retry: false,
  });
}