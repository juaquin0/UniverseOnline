import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import NavigationTab from "@/components/NavigationTab";
import QuestionForm from "@/components/QuestionForm";
import AnswerSection from "@/components/AnswerSection";
import RelatedQuestions from "@/components/RelatedQuestions";
import { useQuery } from "@tanstack/react-query";

const AskQuestion = () => {
  const [location, setLocation] = useLocation();
  const [submittedQuestionId, setSubmittedQuestionId] = useState<number | null>(null);
  
  // Check for question ID in URL query params
  const params = new URLSearchParams(location.split("?")[1]);
  const questionIdParam = params.get("id");
  
  useEffect(() => {
    if (questionIdParam) {
      const id = parseInt(questionIdParam);
      if (!isNaN(id)) {
        setSubmittedQuestionId(id);
      }
    }
  }, [questionIdParam]);

  const { data: questionDetails } = useQuery({
    queryKey: submittedQuestionId ? [`/api/questions/${submittedQuestionId}`] : null,
    enabled: !!submittedQuestionId,
  });

  const handleQuestionSubmitted = (questionId: number) => {
    setSubmittedQuestionId(questionId);
    setLocation(`/ask?id=${questionId}`, { replace: true });
    
    // Scroll to answer section with slight delay for animation
    setTimeout(() => {
      document.getElementById("answer-section")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  return (
    <main className="flex-grow flex flex-col">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-4 h-16">
            <button 
              className="flex items-center text-primary font-medium"
              onClick={() => setLocation("/")}
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-5 w-5 mr-1" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth="2" 
                  d="M15 19l-7-7 7-7" 
                />
              </svg>
              Back to Quiz
            </button>
          </div>
        </div>
      </div>

      <NavigationTab activeTab="Ask a Question" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <QuestionForm onQuestionSubmitted={handleQuestionSubmitted} />
      </div>

      {submittedQuestionId && (
        <div id="answer-section">
          <AnswerSection questionId={submittedQuestionId} />
        </div>
      )}

      <RelatedQuestions 
        currentTopic={questionDetails?.question?.topic} 
        currentQuestionId={submittedQuestionId ?? undefined}
      />
    </main>
  );
};

export default AskQuestion;
