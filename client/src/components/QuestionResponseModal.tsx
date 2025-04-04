import React from 'react';
import { X } from 'lucide-react';
import { QuestionHistoryItem } from '@/hooks/use-question-history';

interface QuestionResponseModalProps {
  historyItem: QuestionHistoryItem | null;
  onClose: () => void;
}

const QuestionResponseModal: React.FC<QuestionResponseModalProps> = ({ 
  historyItem, 
  onClose 
}) => {
  if (!historyItem) return null;

  const { question, response, timestamp, topic } = historyItem;
  const dateString = new Date(timestamp).toLocaleString();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-semibold text-neutral-800">Question Details</h2>
          <button 
            onClick={onClose}
            className="text-neutral-500 hover:text-neutral-700 focus:outline-none"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="overflow-y-auto p-6 flex-grow">
          <div className="mb-6">
            <h3 className="font-medium text-neutral-500 mb-1">Question</h3>
            <p className="text-lg text-neutral-900">{question}</p>
            <div className="flex items-center mt-2 text-sm text-neutral-500">
              <span className="mr-4">Topic: {topic}</span>
              <span>Asked on: {dateString}</span>
            </div>
          </div>
          
          {response && (
            <>
              {response.approach && (
                <div className="mb-6">
                  <h3 className="font-medium text-neutral-500 mb-2">Approach</h3>
                  <div className="bg-neutral-50 p-4 rounded-md text-neutral-800 whitespace-pre-wrap">
                    {response.approach}
                  </div>
                </div>
              )}
              
              {response.hints && response.hints.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-medium text-neutral-500 mb-2">Hints</h3>
                  <ul className="space-y-2">
                    {response.hints.map((hint: any, index: number) => (
                      <li key={index} className="bg-neutral-50 p-3 rounded-md">
                        <p className="text-neutral-800">{hint.text}</p>
                        {hint.source && (
                          <p className="text-sm text-primary mt-1">Source: {hint.source}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {response.guidingQuestions && response.guidingQuestions.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-medium text-neutral-500 mb-2">Guiding Questions</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    {response.guidingQuestions.map((question: string, index: number) => (
                      <li key={index} className="text-neutral-800">{question}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {response.relatedConcepts && response.relatedConcepts.length > 0 && (
                <div>
                  <h3 className="font-medium text-neutral-500 mb-2">Related Concepts</h3>
                  <div className="flex flex-wrap gap-2">
                    {response.relatedConcepts.map((concept: string, index: number) => (
                      <span key={index} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                        {concept}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        
        <div className="p-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-md"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuestionResponseModal;