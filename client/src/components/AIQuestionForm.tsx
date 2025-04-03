import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getQueryFn } from "@/lib/queryClient";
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
      const fetchFn = getQueryFn<any>({ on401: "throw" });
      const response = await fetchFn("/api/ai/question-help", {
        method: "POST",
        body: JSON.stringify({ question }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      onQuestionSubmitted(question, response);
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
          Need help understanding a chemistry concept? I'm here to guide your learning process! 
          I'll provide hints and learning approaches instead of full answers to help you develop your 
          problem-solving skills.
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
                  Getting hints...
                </>
              ) : (
                <>
                  <SendIcon className="mr-2 h-4 w-4" />
                  Get hints and guidance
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