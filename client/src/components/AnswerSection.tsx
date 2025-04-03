import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import HintSection from "./HintSection";
import ProfessorFeedbackModal from "./ProfessorFeedbackModal";

interface AnswerSectionProps {
  questionId: number;
}

const AnswerSection: React.FC<AnswerSectionProps> = ({ questionId }) => {
  const { toast } = useToast();
  const [showHints, setShowHints] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: [`/api/questions/${questionId}`],
    enabled: !!questionId,
  });

  const { mutate: markHelpful } = useMutation({
    mutationFn: async ({ answerId, helpful }: { answerId: number; helpful: boolean }) => {
      await apiRequest("PATCH", `/api/answers/${answerId}/helpful`, { helpful });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/questions/${questionId}`] });
      toast({
        title: "Feedback submitted",
        description: "Thank you for your feedback!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit feedback",
        variant: "destructive",
      });
    },
  });

  const handleFeedback = (helpful: boolean) => {
    if (data?.answer) {
      markHelpful({ answerId: data.answer.id, helpful });
      
      // Show professor feedback modal if not helpful
      if (!helpful) {
        setTimeout(() => setShowModal(true), 500);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white shadow-sm rounded-lg overflow-hidden p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6 mb-6"></div>
            <div className="h-10 bg-gray-200 rounded w-1/4"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white shadow-sm rounded-lg overflow-hidden p-6">
          <div className="text-center text-red-500">
            Error loading answer. Please try again.
          </div>
        </div>
      </div>
    );
  }

  const { question, answer, hints = [], resources = [] } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <div className="px-6 py-5 border-b border-neutral-200">
          <h2 className="text-xl font-semibold text-neutral-800">Question Answer</h2>
        </div>

        <div className="p-6">
          <div className="bg-neutral-50 p-4 rounded-md mb-6">
            <h3 className="text-sm font-medium text-neutral-500">Your Question:</h3>
            <p className="mt-1 text-base text-neutral-800">{question.text}</p>
          </div>

          <div className="mb-6">
            <h3 className="text-sm font-medium text-neutral-500 mb-2">Answer:</h3>
            <div 
              className="prose prose-sm max-w-none" 
              dangerouslySetInnerHTML={{ __html: answer ? answer.text.replace(/\n/g, '<br/>') : 'No answer available yet.' }}
            />
          </div>

          {answer && (
            <div className="border-t border-neutral-200 pt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <h3 className="text-sm font-medium text-neutral-700">Was this answer helpful?</h3>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className={`${answer.helpful === true ? 'bg-primary text-white' : ''}`}
                      onClick={() => handleFeedback(true)}
                    >
                      <Check className="h-4 w-4 mr-1 text-success" />
                      Yes
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className={`${answer.helpful === false ? 'bg-primary text-white' : ''}`}
                      onClick={() => handleFeedback(false)}
                    >
                      <X className="h-4 w-4 mr-1 text-error" />
                      No
                    </Button>
                  </div>
                </div>

                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowHints(!showHints)}
                  >
                    {showHints ? (
                      <>
                        <X className="h-4 w-4 mr-1 text-warning" />
                        Hide Hints
                      </>
                    ) : (
                      <>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4 mr-1 text-warning"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                          />
                        </svg>
                        Get Hints
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {showHints && <HintSection hints={hints} resources={resources} />}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <ProfessorFeedbackModal
          questionId={questionId}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default AnswerSection;
