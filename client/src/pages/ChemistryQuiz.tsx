import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// Define the question interface
interface Question {
  id: number;
  text: string;
  answer: string;
}

// Define the diagnostic question interface
interface DiagnosticQuestion {
  id: number;
  text: string;
  answer: string;
  concept: string;
}

// Sample questions
const questions: Question[] = [
  {
    id: 1,
    text: "What is the chemical formula for water?",
    answer: "h2o",
  },
  {
    id: 2,
    text: "What element has the symbol 'Na'?",
    answer: "sodium",
  },
  {
    id: 3,
    text: "What is the pH of a neutral solution?",
    answer: "7",
  },
  {
    id: 4,
    text: "What is the main gas responsible for the greenhouse effect?",
    answer: "carbon dioxide",
  },
  {
    id: 5,
    text: "What is the chemical symbol for gold?",
    answer: "au",
  },
];

// Sample diagnostic questions for each main question
const diagnosticQuestions: { [key: number]: DiagnosticQuestion[] } = {
  1: [
    {
      id: 1,
      text: "How many hydrogen atoms are in a water molecule?",
      answer: "2",
      concept: "molecular composition",
    },
    {
      id: 2,
      text: "What element besides hydrogen is present in water?",
      answer: "oxygen",
      concept: "elements",
    },
    {
      id: 3,
      text: "How many oxygen atoms are in a water molecule?",
      answer: "1",
      concept: "molecular composition",
    },
    {
      id: 4,
      text: "What does the subscript in a chemical formula represent?",
      answer: "number of atoms",
      concept: "notation",
    },
  ],
  2: [
    {
      id: 1,
      text: "Is 'Na' a chemical symbol from the periodic table?",
      answer: "yes",
      concept: "periodic table",
    },
    {
      id: 2,
      text: "Which group in the periodic table contains Na?",
      answer: "alkali metals",
      concept: "element classification",
    },
    {
      id: 3,
      text: "Is sodium a metal, nonmetal, or metalloid?",
      answer: "metal",
      concept: "element properties",
    },
    {
      id: 4,
      text: "What is the atomic number of sodium?",
      answer: "11",
      concept: "atomic structure",
    },
  ],
  3: [
    {
      id: 1,
      text: "Is a pH of 7 acidic, neutral, or basic?",
      answer: "neutral",
      concept: "pH scale",
    },
    {
      id: 2,
      text: "What happens to pH when a solution becomes more acidic?",
      answer: "decreases",
      concept: "acid-base theory",
    },
    {
      id: 3,
      text: "What is the pH range of the scale?",
      answer: "0-14",
      concept: "pH scale",
    },
    {
      id: 4,
      text: "What does pH measure?",
      answer: "acidity",
      concept: "acid-base theory",
    },
  ],
  4: [
    {
      id: 1,
      text: "Is CO2 a greenhouse gas?",
      answer: "yes",
      concept: "environmental chemistry",
    },
    {
      id: 2,
      text: "How many oxygen atoms are in a carbon dioxide molecule?",
      answer: "2",
      concept: "molecular composition",
    },
    {
      id: 3,
      text: "What is the chemical formula for carbon dioxide?",
      answer: "co2",
      concept: "chemical formulas",
    },
    {
      id: 4,
      text: "Is carbon dioxide naturally present in the atmosphere?",
      answer: "yes",
      concept: "environmental chemistry",
    },
  ],
  5: [
    {
      id: 1,
      text: "Is gold a transition metal?",
      answer: "yes",
      concept: "element classification",
    },
    {
      id: 2,
      text: "What is the origin of the symbol 'Au' for gold?",
      answer: "latin",
      concept: "element symbols",
    },
    {
      id: 3,
      text: "Is gold reactive with other elements?",
      answer: "no",
      concept: "reactivity",
    },
    {
      id: 4,
      text: "What is gold's atomic number?",
      answer: "79",
      concept: "atomic structure",
    },
  ],
};

const ChemistryQuiz = () => {
  // State for current question and user input
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showNextButton, setShowNextButton] = useState(false);
  const [quizComplete, setQuizComplete] = useState(false);
  
  // State for diagnostic questions
  const [diagnosticMode, setDiagnosticMode] = useState(false);
  const [currentDiagnosticIndex, setCurrentDiagnosticIndex] = useState(0);
  const [diagnosticAnswer, setDiagnosticAnswer] = useState("");
  const [errorPatterns, setErrorPatterns] = useState<string[]>([]);
  const [diagnosticFeedback, setDiagnosticFeedback] = useState("");

  // Refs for the textboxes
  const mainInputRef = useRef<HTMLTextAreaElement>(null);
  const diagnosticInputRef = useRef<HTMLTextAreaElement>(null);

  const currentQuestion = questions[currentQuestionIndex];
  
  // Focus on the appropriate input based on the current state
  useEffect(() => {
    if (diagnosticMode && diagnosticInputRef.current) {
      diagnosticInputRef.current.focus();
    } else if (!diagnosticMode && mainInputRef.current) {
      mainInputRef.current.focus();
    }
  }, [diagnosticMode, currentQuestionIndex, currentDiagnosticIndex]);

  // Handle main question submission
  const handleSubmitAnswer = () => {
    const normalizedUserAnswer = userAnswer.trim().toLowerCase();
    const normalizedCorrectAnswer = currentQuestion.answer.trim().toLowerCase();
    
    if (normalizedUserAnswer === normalizedCorrectAnswer) {
      setIsCorrect(true);
      setFeedback("🎉 Congratulations! Your answer is correct.");
      setShowNextButton(true);
    } else {
      setIsCorrect(false);
      setFeedback("That's not quite right. Let's explore this concept further.");
      setDiagnosticMode(true);
    }
  };

  // Handle diagnostic question submission
  const handleDiagnosticSubmit = () => {
    const currentDiagnosticQuestion = diagnosticQuestions[currentQuestion.id][currentDiagnosticIndex];
    const normalizedUserAnswer = diagnosticAnswer.trim().toLowerCase();
    const normalizedCorrectAnswer = currentDiagnosticQuestion.answer.trim().toLowerCase();
    
    // Record the concept from the diagnostic question for pattern identification
    if (normalizedUserAnswer !== normalizedCorrectAnswer) {
      setErrorPatterns([...errorPatterns, currentDiagnosticQuestion.concept]);
    }
    
    if (currentDiagnosticIndex < 3) {
      // More diagnostic questions to go
      setCurrentDiagnosticIndex(currentDiagnosticIndex + 1);
      setDiagnosticAnswer("");
      setDiagnosticFeedback("");
    } else {
      // End of diagnostic questions
      // Identify the pattern
      const conceptCounts: { [key: string]: number } = {};
      [...errorPatterns, currentDiagnosticQuestion.concept].forEach(concept => {
        conceptCounts[concept] = (conceptCounts[concept] || 0) + 1;
      });
      
      // Find the most common error concept
      let mostCommonConcept = '';
      let highestCount = 0;
      
      Object.entries(conceptCounts).forEach(([concept, count]) => {
        if (count > highestCount) {
          mostCommonConcept = concept;
          highestCount = count;
        }
      });
      
      // Log the pattern (in a real app, this would be sent to a server)
      console.log(`Error pattern identified: ${mostCommonConcept}`);
      
      setDiagnosticFeedback(`We've identified that you might benefit from reviewing concepts related to ${mostCommonConcept}. Let's move on to the next question.`);
      setShowNextButton(true);
      setDiagnosticMode(false);
      setCurrentDiagnosticIndex(0);
      setErrorPatterns([]);
    }
  };

  // Handle moving to the next question
  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setUserAnswer("");
      setFeedback("");
      setIsCorrect(null);
      setShowNextButton(false);
      setDiagnosticAnswer("");
      setDiagnosticFeedback("");
    } else {
      setQuizComplete(true);
      setFeedback("Congratulations! You've completed the chemistry quiz.");
    }
  };

  // Get the current diagnostic question
  const currentDiagnosticQuestion = diagnosticMode && currentQuestion
    ? diagnosticQuestions[currentQuestion.id][currentDiagnosticIndex]
    : null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-8 flex justify-center">
        <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
            className="w-12 h-12"
          >
            <path
              d="M10 2v6m4-6v6m-7 6a7 7 0 1 0 14 0 7 7 0 0 0-14 0z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 12a3 3 0 0 0-3 3v5m6-5a3 3 0 0 0-3-3 3 3 0 0 0-3 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-neutral-800">Chemistry Quiz</h1>
        <p className="text-neutral-600 mt-1">
          Test your knowledge of basic chemistry concepts
        </p>
      </div>

      {!quizComplete ? (
        <>
          {/* Question Box */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <h2 className="text-sm font-medium text-neutral-500 mb-2">
                Question {currentQuestionIndex + 1} of {questions.length}
              </h2>
              <p className="text-lg font-medium text-neutral-800 mb-4">
                {currentQuestion.text}
              </p>
              <div className="mt-4">
                <textarea
                  ref={mainInputRef}
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  disabled={isCorrect !== null || diagnosticMode}
                  className="w-full border-2 border-neutral-300 rounded-md p-3 h-20 focus:border-primary focus:ring-1 focus:ring-primary"
                  placeholder="Type your answer here..."
                ></textarea>
                {isCorrect === null && !diagnosticMode && (
                  <div className="mt-4 flex justify-end">
                    <Button onClick={handleSubmitAnswer}>Submit Answer</Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Feedback and Diagnostic Questions Box */}
          <Card>
            <CardContent className="p-6">
              {feedback && (
                <div className={`mb-4 font-medium ${isCorrect ? 'text-green-600' : 'text-amber-600'}`}>
                  {feedback}
                </div>
              )}

              {diagnosticMode && currentDiagnosticQuestion && (
                <div className="mt-4">
                  <h3 className="text-md font-medium text-neutral-700 mb-2">
                    Follow-up Question {currentDiagnosticIndex + 1}:
                  </h3>
                  <p className="text-neutral-800 mb-4">{currentDiagnosticQuestion.text}</p>
                  <textarea
                    ref={diagnosticInputRef}
                    value={diagnosticAnswer}
                    onChange={(e) => setDiagnosticAnswer(e.target.value)}
                    className="w-full border-2 border-neutral-300 rounded-md p-3 h-20 focus:border-primary focus:ring-1 focus:ring-primary"
                    placeholder="Type your answer here..."
                  ></textarea>
                  <div className="mt-4 flex justify-end">
                    <Button onClick={handleDiagnosticSubmit}>Submit</Button>
                  </div>
                </div>
              )}

              {diagnosticFeedback && (
                <div className="mt-4 text-neutral-700">
                  {diagnosticFeedback}
                </div>
              )}

              {showNextButton && (
                <div className="mt-6 flex justify-end">
                  <Button onClick={handleNextQuestion}>
                    Next Question
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="p-6 text-center">
            <h2 className="text-2xl font-bold text-green-600 mb-4">Quiz Complete!</h2>
            <p className="text-neutral-700 mb-6">Thank you for completing the chemistry quiz.</p>
            <Button onClick={() => window.location.reload()}>Start Over</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ChemistryQuiz;