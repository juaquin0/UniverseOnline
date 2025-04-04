import { useState } from "react";
import { useLocation } from "wouter";
import NavigationTab from "@/components/NavigationTab";
import AIQuestionForm from "@/components/AIQuestionForm";
import AIAnswerSection from "@/components/AIAnswerSection";
import CompleteAnswerModal from "@/components/CompleteAnswerModal";
import RelatedQuestions from "@/components/RelatedQuestions";
import UniVerseLogo from "@/assets/UniVerseAIOnlinev2.png";
import { useQuestionHistory } from "@/hooks/use-question-history";
import { apiRequest } from "@/lib/queryClient";

const AskQuestionAI = () => {
  const [location, setLocation] = useLocation();
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<any | null>(null);
  const [showCompleteAnswer, setShowCompleteAnswer] = useState(false);
  const [completeAnswer, setCompleteAnswer] = useState<any | null>(null);
  const [isLoadingAnswer, setIsLoadingAnswer] = useState(false);
  const { addQuestion } = useQuestionHistory();
  
  const handleQuestionSubmitted = (question: string, response: any) => {
    setCurrentQuestion(question);
    setAiResponse(response);
    
    // Reset complete answer state
    setCompleteAnswer(null);
    setShowCompleteAnswer(false);
    
    // Save question to history
    const topic = response.relatedConcepts && response.relatedConcepts.length > 0 
      ? response.relatedConcepts[0] 
      : "Chemistry";
    
    addQuestion({
      question,
      response,
      topic
    });
    
    // Scroll to answer section with slight delay for animation
    setTimeout(() => {
      document.getElementById("answer-section")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };
  
  const handleGetAnswer = async () => {
    if (!currentQuestion) return;
    
    setIsLoadingAnswer(true);
    setShowCompleteAnswer(true);
    
    try {
      const response = await apiRequest(
        'POST',
        '/api/ai/complete-answer',
        { question: currentQuestion }
      );
      
      const answer = await response.json();
      setCompleteAnswer(answer);
    } catch (error) {
      console.error('Error fetching complete answer:', error);
      setCompleteAnswer(null);
    } finally {
      setIsLoadingAnswer(false);
    }
  };

  return (
    <main className="flex-grow flex flex-col">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center">
              <img 
                src={UniVerseLogo} 
                alt="UniVerseAI Online Logo" 
                className="h-10" 
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-primary/10 to-primary/20 py-5 border-y border-primary/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-lg font-medium text-neutral-800">
            Welcome to UniVerse Online! We are an online learning module that helps students with any chemistry-related question!
          </p>
        </div>
      </div>

      <NavigationTab activeTab="Ask a Question" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AIQuestionForm onQuestionSubmitted={handleQuestionSubmitted} />
      </div>

      {currentQuestion && aiResponse && (
        <div id="answer-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <AIAnswerSection 
            question={currentQuestion} 
            response={aiResponse} 
            onGetAnswer={handleGetAnswer}
          />
        </div>
      )}
      
      {showCompleteAnswer && (
        <CompleteAnswerModal
          question={currentQuestion || ""}
          completeAnswer={completeAnswer}
          onClose={() => setShowCompleteAnswer(false)}
          isLoading={isLoadingAnswer}
        />
      )}

      {currentQuestion && aiResponse?.relatedConcepts && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="bg-white shadow-sm rounded-lg overflow-hidden">
            <div className="px-6 py-5 border-b border-neutral-200">
              <h2 className="text-xl font-semibold text-neutral-800">
                Keep Learning
              </h2>
            </div>
            <div className="p-6">
              <p className="text-neutral-700 mb-4">
                Based on your question, you might want to explore these topics further:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                {aiResponse.relatedConcepts.map((concept: string, index: number) => (
                  <li key={index} className="text-neutral-700">
                    <span className="font-medium">{concept}:</span> Try asking questions about this concept to deepen your understanding.
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default AskQuestionAI;