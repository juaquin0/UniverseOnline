import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Question } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

interface RelatedQuestionsProps {
  currentTopic?: string;
  currentQuestionId?: number;
}

const RelatedQuestions: React.FC<RelatedQuestionsProps> = ({
  currentTopic = "Any topic",
  currentQuestionId,
}) => {
  const { data: questions, isLoading } = useQuery({
    queryKey: [`/api/questions`, { topic: currentTopic }],
  });

  const getQuestionTopicColor = (topic: string) => {
    const topicColors: Record<string, string> = {
      "Atomic Structure": "bg-green-100 text-green-800",
      "Chemical Bonding": "bg-blue-100 text-blue-800",
      "Periodic Table": "bg-yellow-100 text-yellow-800",
      "Molecular Structure": "bg-purple-100 text-purple-800",
      "Stoichiometry": "bg-red-100 text-red-800",
      "Thermochemistry": "bg-orange-100 text-orange-800",
      "Solutions and Concentrations": "bg-indigo-100 text-indigo-800",
      "Acids and Bases": "bg-pink-100 text-pink-800",
      "Redox Reactions": "bg-teal-100 text-teal-800",
    };

    return topicColors[topic] || "bg-gray-100 text-gray-800";
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <h2 className="text-lg font-medium text-neutral-800 mb-4">Related Questions</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white shadow-sm rounded-lg overflow-hidden border border-neutral-200">
              <div className="p-4">
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-6 w-full mb-2" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-full mb-2" />
                <div className="mt-3 flex items-center gap-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return null;
  }

  // Filter out the current question and limit to 3 related questions
  const relatedQuestions = questions
    .filter((q: Question) => q.id !== currentQuestionId)
    .slice(0, 3);

  if (relatedQuestions.length === 0) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h2 className="text-lg font-medium text-neutral-800 mb-4">Related Questions</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {relatedQuestions.map((question: Question) => (
          <div
            key={question.id}
            className="bg-white shadow-sm rounded-lg overflow-hidden border border-neutral-200 hover:border-primary-light transition-colors"
          >
            <div className="p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0 pt-0.5">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getQuestionTopicColor(question.topic || "")}`}>
                    {question.topic || "General Chemistry"}
                  </span>
                </div>
              </div>
              <h3 className="mt-2 text-base font-medium text-neutral-800">
                <Link href={`/ask?id=${question.id}`}>
                  <a className="hover:text-primary">{question.text}</a>
                </Link>
              </h3>
              <div className="mt-3 flex items-center text-sm text-neutral-500">
                <span>Viewed {question.views} times</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RelatedQuestions;
