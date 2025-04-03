import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import NavigationTab from "@/components/NavigationTab";
import { CHEMISTRY_TOPICS } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchX } from "lucide-react";
import { Input } from "@/components/ui/input";

const BrowseQuestions = () => {
  const [selectedTopic, setSelectedTopic] = useState<string>("Any topic");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const { data: questions, isLoading } = useQuery({
    queryKey: [`/api/questions`, { topic: selectedTopic }],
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

  const filteredQuestions = questions
    ? questions.filter((q: any) =>
        q.text.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <main className="flex-grow flex flex-col">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-4 h-16">
            <Link href="/">
              <a className="flex items-center text-primary font-medium">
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
              </a>
            </Link>
          </div>
        </div>
      </div>

      <NavigationTab activeTab="Browse Questions" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white shadow-sm rounded-lg overflow-hidden mb-6">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-neutral-800 mb-4">
              Browse Chemistry Questions
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="col-span-1">
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Filter by Topic
                </label>
                <Select
                  value={selectedTopic}
                  onValueChange={setSelectedTopic}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select topic" />
                  </SelectTrigger>
                  <SelectContent>
                    {CHEMISTRY_TOPICS.map((topic) => (
                      <SelectItem key={topic} value={topic}>
                        {topic}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="col-span-2">
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Search Questions
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchX className="h-5 w-5 text-neutral-400" />
                  </div>
                  <Input
                    type="text"
                    placeholder="Search by keyword..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {isLoading ? (
            Array(5)
              .fill(0)
              .map((_, i) => (
                <div
                  key={i}
                  className="bg-white shadow-sm rounded-lg overflow-hidden border border-neutral-200"
                >
                  <div className="p-4">
                    <div className="flex justify-between">
                      <Skeleton className="h-5 w-28 mb-2" />
                      <Skeleton className="h-5 w-20" />
                    </div>
                    <Skeleton className="h-6 w-full mb-2" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
              ))
          ) : filteredQuestions.length === 0 ? (
            <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-neutral-200 p-8 text-center">
              <p className="text-neutral-600">
                No questions found. Try changing your search or topic filter.
              </p>
            </div>
          ) : (
            filteredQuestions.map((question: any) => (
              <div
                key={question.id}
                className="bg-white shadow-sm rounded-lg overflow-hidden border border-neutral-200 hover:border-primary-light transition-colors"
              >
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-shrink-0">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getQuestionTopicColor(
                          question.topic || ""
                        )}`}
                      >
                        {question.topic || "General Chemistry"}
                      </span>
                    </div>
                    <span className="text-sm text-neutral-500">
                      {question.views} views
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-medium text-neutral-800">
                    <Link href={`/ask?id=${question.id}`}>
                      <a className="hover:text-primary">{question.text}</a>
                    </Link>
                  </h3>
                  <div className="mt-2">
                    <Link href={`/ask?id=${question.id}`}>
                      <a className="text-primary hover:text-primary-dark text-sm font-medium">
                        View answer and hints
                      </a>
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
};

export default BrowseQuestions;
