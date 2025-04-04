import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Lightbulb,
  BookOpen,
  HelpCircle,
  ChevronRight,
  ArrowUpRight,
  BrainCircuit,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface AIAnswerSectionProps {
  question: string;
  response: {
    approach: string;
    hints: { text: string; source: string }[];
    guidingQuestions: string[];
    relatedConcepts: string[];
  };
  onGetAnswer: () => void;
}

const AIAnswerSection = ({ question, response, onGetAnswer }: AIAnswerSectionProps) => {
  return (
    <div className="bg-white shadow-sm rounded-lg overflow-hidden">
      <div className="px-6 py-5 border-b border-neutral-200">
        <h2 className="text-xl font-semibold text-neutral-800">
          Your Learning Guide
        </h2>
        <p className="text-neutral-600 mt-1">
          Here's guidance to help you work through this problem:
        </p>
      </div>
      
      <div className="p-6">
        <div className="mb-6">
          <h3 className="text-md font-medium text-neutral-800 mb-2">Your question:</h3>
          <Card className="p-4 bg-neutral-50">
            <p className="text-neutral-800">{question}</p>
          </Card>
        </div>
        
        {/* Approach section */}
        <div className="mb-6">
          <div className="flex items-start mb-3">
            <div className="bg-primary/10 p-2 rounded-full mr-3">
              <BrainCircuit className="h-5 w-5 text-primary" />
            </div>
            <h3 className="text-lg font-medium text-neutral-800">Approach</h3>
          </div>
          <p className="text-neutral-700 ml-10">{response.approach}</p>
        </div>

        <Separator className="my-6" />
        
        {/* Hints section */}
        <div className="mb-6">
          <div className="flex items-start mb-3">
            <div className="bg-amber-100 p-2 rounded-full mr-3">
              <Lightbulb className="h-5 w-5 text-amber-600" />
            </div>
            <h3 className="text-lg font-medium text-neutral-800">Helpful Hints</h3>
          </div>
          
          <div className="space-y-4 ml-10">
            {response.hints.map((hint, index) => (
              <div key={index} className="bg-amber-50 p-4 rounded-md">
                <p className="text-neutral-800 mb-2">{hint.text}</p>
                <p className="text-sm text-neutral-500 flex items-center">
                  <BookOpen className="h-4 w-4 mr-1" /> 
                  <span>Source: {hint.source}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
        
        {/* Guiding Questions section */}
        <div className="mb-6">
          <div className="flex items-start mb-3">
            <div className="bg-blue-100 p-2 rounded-full mr-3">
              <HelpCircle className="h-5 w-5 text-blue-600" />
            </div>
            <h3 className="text-lg font-medium text-neutral-800">
              Questions to Ask Yourself
            </h3>
          </div>
          
          <div className="space-y-3 ml-10">
            {response.guidingQuestions.map((question, index) => (
              <div key={index} className="flex items-start">
                <ChevronRight className="h-5 w-5 text-blue-500 mr-2 shrink-0 mt-0.5" />
                <p className="text-neutral-700">{question}</p>
              </div>
            ))}
          </div>
        </div>
        
        {/* Related Concepts section */}
        <div>
          <div className="flex items-start mb-3">
            <div className="bg-purple-100 p-2 rounded-full mr-3">
              <BookOpen className="h-5 w-5 text-purple-600" />
            </div>
            <h3 className="text-lg font-medium text-neutral-800">
              Related Concepts to Explore
            </h3>
          </div>
          
          <div className="flex flex-wrap gap-2 ml-10">
            {response.relatedConcepts.map((concept, index) => (
              <Button 
                key={index} 
                variant="outline" 
                className="rounded-full bg-purple-50 border-purple-100 hover:bg-purple-100"
              >
                {concept}
                <ArrowUpRight className="ml-1 h-3 w-3" />
              </Button>
            ))}
          </div>
          
          <div className="mt-4 ml-10 text-sm text-neutral-500">
            <p>
              Remember: The goal is to learn how to approach chemistry problems, not just get answers. 
              Try working through the problem using these hints before asking for more help.
            </p>
          </div>
          
          <div className="mt-8 pt-6 border-t border-neutral-200 ml-10">
            <div className="flex items-center justify-between">
              <p className="text-neutral-600">Still struggling with this problem?</p>
              <Button 
                onClick={onGetAnswer}
                className="bg-primary hover:bg-primary/90"
              >
                Get Complete Answer
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAnswerSection;