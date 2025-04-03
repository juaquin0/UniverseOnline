import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";

interface AIQuestionFormProps {
  onQuestionSubmitted: (question: string, response: any) => void;
}

const AIQuestionForm: React.FC<AIQuestionFormProps> = ({ onQuestionSubmitted }) => {
  const { toast } = useToast();
  const [question, setQuestion] = useState("");
  
  const { mutate: submitQuestion, isPending } = useMutation({
    mutationFn: async (question: string) => {
      const response = await apiRequest("POST", "/api/ai/question-help", { question });
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Question analyzed",
        description: "AI has analyzed your question!",
      });
      onQuestionSubmitted(question, data);
      setQuestion("");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to analyze question",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim()) {
      submitQuestion(question);
    } else {
      toast({
        title: "Empty question",
        description: "Please enter a chemistry question.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="bg-white shadow-sm rounded-lg overflow-hidden">
      <div className="px-6 py-5 border-b border-neutral-200">
        <h2 className="text-xl font-semibold text-neutral-800">
          Ask Your Chemistry Question
        </h2>
        <p className="mt-1 text-sm text-neutral-600">
          Type your chemistry question and get AI-powered answers and guidance
        </p>
      </div>

      <div className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-neutral-700" htmlFor="question">
              Your Question
            </label>
            <Textarea
              id="question"
              placeholder="E.g., What is the difference between an atom and a molecule?"
              className="mt-1 shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-neutral-300 rounded-md"
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={isPending}
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isPending}
              className="ml-3 inline-flex items-center justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Submit Question"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AIQuestionForm;