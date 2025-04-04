import React from 'react';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CompleteAnswerModalProps {
  question: string;
  completeAnswer: {
    answer: string;
    explanation: string;
    keyTakeaways: string[];
    commonMistakes: string[];
  } | null;
  onClose: () => void;
  isLoading: boolean;
}

const CompleteAnswerModal: React.FC<CompleteAnswerModalProps> = ({
  question,
  completeAnswer,
  onClose,
  isLoading
}) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center bg-primary text-white">
          <h2 className="text-xl font-semibold">Complete Answer</h2>
          <button 
            onClick={onClose}
            className="text-white hover:text-neutral-200 focus:outline-none"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="overflow-y-auto p-6 flex-grow">
          <div className="mb-6">
            <h3 className="font-medium text-neutral-500 mb-1">Your Question</h3>
            <p className="text-lg text-neutral-900">{question}</p>
          </div>
          
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <p className="mt-4 text-neutral-600">Generating complete answer...</p>
            </div>
          ) : completeAnswer ? (
            <>
              <div className="mb-6">
                <h3 className="font-medium text-neutral-500 mb-2">Answer</h3>
                <div className="bg-primary/10 p-4 rounded-md text-neutral-800 whitespace-pre-wrap">
                  {completeAnswer.answer}
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium text-neutral-500 mb-2">Explanation</h3>
                <div className="bg-neutral-50 p-4 rounded-md text-neutral-800 whitespace-pre-wrap">
                  {completeAnswer.explanation}
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium text-neutral-500 mb-2">Key Takeaways</h3>
                <ul className="space-y-2">
                  {completeAnswer.keyTakeaways.map((takeaway, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                      <span className="text-neutral-800">{takeaway}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h3 className="font-medium text-neutral-500 mb-2">Common Mistakes</h3>
                <ul className="space-y-2">
                  {completeAnswer.commonMistakes.map((mistake, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
                      <span className="text-neutral-800">{mistake}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-neutral-500">Failed to load the complete answer. Please try again.</p>
            </div>
          )}
          
          <div className="mt-6 pt-6 border-t border-neutral-200 text-sm text-neutral-500">
            <p>
              Remember: Understanding the solution process is more important than the answer itself. Try to identify 
              which steps were challenging for you and focus on mastering those concepts.
            </p>
          </div>
        </div>
        
        <div className="p-4 border-t bg-neutral-50">
          <Button
            onClick={onClose}
            className="w-full md:w-auto"
            variant="outline"
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CompleteAnswerModal;