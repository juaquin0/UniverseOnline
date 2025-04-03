import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/queryClient";
import { Sparkles, SendIcon, Loader2 } from "lucide-react";

interface AIQuestionFormProps {
  onQuestionSubmitted: (question: string, response: any) => void;
}

const AIQuestionForm = ({ onQuestionSubmitted }: AIQuestionFormProps) => {
  const [question, setQuestion] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await apiRequest(
        "POST", 
        "/api/ai/question-help", 
        { question }
      );
      const responseData = await response.json();
      onQuestionSubmitted(question, responseData);
    } catch (err) {
      setError("Failed to get a response. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-sm rounded-lg overflow-hidden">
      <div className="px-6 py-5 border-b border-neutral-200 flex items-center">
        <Sparkles className="w-5 h-5 text-primary mr-2" />
        <h2 className="text-xl font-semibold text-neutral-800">
          Ask a Chemistry Question
        </h2>
      </div>
      
      <div className="p-6">
        <p className="text-neutral-700 mb-6">
          Type your chemistry question and we'll provide help!
        </p>
        
        <form onSubmit={handleSubmit}>
          <Textarea
            placeholder="E.g., How do you calculate pH? What are the trends in the periodic table? How do chemical equilibria work?"
            className="min-h-32 mb-4 resize-none"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={isLoading}
          />
          
          {error && (
            <div className="text-red-500 text-sm mb-4">
              {error}
            </div>
          )}
          
          <div className="flex justify-end">
            <Button type="submit" disabled={isLoading || !question.trim()}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Getting help...
                </>
              ) : (
                <>
                  <SendIcon className="mr-2 h-4 w-4" />
                  Get help
                </>
              )}
            </Button>
          </div>
          
          <div className="mt-4 text-sm text-neutral-500">
            <p>
              Tips for good questions:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Be specific about what you're trying to understand</li>
              <li>Include any context or background information</li>
              <li>Mention what aspects you find confusing</li>
            </ul>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AIQuestionForm;