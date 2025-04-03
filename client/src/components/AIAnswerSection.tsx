import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, X, BookOpen, Lightbulb } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface AIAnswerSectionProps {
  question: string;
  response: {
    answer: string;
    hints: { text: string; source: string }[];
    relatedConcepts: string[];
  };
}

const AIAnswerSection: React.FC<AIAnswerSectionProps> = ({ question, response }) => {
  const { toast } = useToast();
  const [showHints, setShowHints] = useState(false);
  const [helpfulFeedback, setHelpfulFeedback] = useState<boolean | null>(null);

  const handleFeedback = (helpful: boolean) => {
    setHelpfulFeedback(helpful);
    
    toast({
      title: helpful ? "Feedback submitted" : "We're sorry to hear that",
      description: helpful 
        ? "Thank you for your feedback! We're glad the answer was helpful."
        : "Thanks for letting us know. We'll work on improving our answers.",
    });
  };

  return (
    <div className="bg-white shadow-sm rounded-lg overflow-hidden">
      <div className="px-6 py-5 border-b border-neutral-200">
        <h2 className="text-xl font-semibold text-neutral-800">Answer</h2>
      </div>

      <div className="p-6">
        <div className="bg-neutral-50 p-4 rounded-md mb-6">
          <h3 className="text-sm font-medium text-neutral-500">Your Question:</h3>
          <p className="mt-1 text-base text-neutral-800">{question}</p>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-medium text-neutral-500 mb-2">Answer:</h3>
          <div className="prose prose-sm max-w-none">
            {response.answer.split('\n').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="border-t border-neutral-200 pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h3 className="text-sm font-medium text-neutral-700">Was this answer helpful?</h3>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  className={`${helpfulFeedback === true ? 'bg-primary text-white' : ''}`}
                  onClick={() => handleFeedback(true)}
                  disabled={helpfulFeedback !== null}
                >
                  <Check className="h-4 w-4 mr-1 text-success" />
                  Yes
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className={`${helpfulFeedback === false ? 'bg-primary text-white' : ''}`}
                  onClick={() => handleFeedback(false)}
                  disabled={helpfulFeedback !== null}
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
                    <Lightbulb className="h-4 w-4 mr-1 text-warning" />
                    Show Hints
                  </>
                )}
              </Button>
            </div>
          </div>

          {showHints && (
            <div className="mt-6 space-y-6">
              <div>
                <h3 className="text-sm font-medium text-neutral-700 mb-3 flex items-center">
                  <Lightbulb className="h-4 w-4 mr-2 text-yellow-500" />
                  Helpful Hints
                </h3>
                <ul className="space-y-2 pl-4">
                  {response.hints.map((hint, index) => (
                    <li key={index} className="text-sm text-neutral-700">
                      <div className="flex items-start">
                        <span className="text-primary font-medium mr-2">{index + 1}.</span>
                        <div>
                          <p>{hint.text}</p>
                          <p className="text-xs text-neutral-500 mt-1">
                            <span className="font-medium">Source:</span> {hint.source}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-medium text-neutral-700 mb-3 flex items-center">
                  <BookOpen className="h-4 w-4 mr-2 text-blue-500" />
                  Related Concepts to Review
                </h3>
                <div className="flex flex-wrap gap-2">
                  {response.relatedConcepts.map((concept, index) => (
                    <Badge key={index} variant="secondary">
                      {concept}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIAnswerSection;