import Anthropic from '@anthropic-ai/sdk';

// the newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Analyzes a chemistry question and provides a helpful response
 */
export async function generateChemistryHelp(question: string): Promise<{
  approach: string;
  hints: { text: string; source: string }[];
  guidingQuestions: string[];
  relatedConcepts: string[];
}> {
  try {
    const prompt = `
    You are a helpful chemistry tutor. A student has asked the following chemistry question:
    
    "${question}"
    
    Please analyze this question and provide ONLY guidance without giving away the full answer:
    1. A brief approach explanation that guides the student on HOW to think about the problem
    2. 3-4 helpful hints that nudge their thinking in the right direction
    3. References to specific textbook sections or resources they might consult
    4. 2-3 guiding questions they should ask themselves to work through the problem
    5. A list of 3-5 related chemistry concepts they should review to strengthen their understanding
    
    Format your response as a JSON object with the following structure:
    {
      "approach": "A short paragraph on the approach to solve/understand this problem (not the answer itself)",
      "hints": [
        {"text": "First hint that guides thinking", "source": "Reference to specific textbook/resource"},
        {"text": "Second hint that guides thinking", "source": "Reference to specific textbook/resource"},
        {"text": "Third hint that guides thinking", "source": "Reference to specific textbook/resource"},
        {"text": "Fourth hint that guides thinking", "source": "Reference to specific textbook/resource"}
      ],
      "guidingQuestions": [
        "First question the student should ask themselves",
        "Second question the student should ask themselves",
        "Third question the student should ask themselves"
      ],
      "relatedConcepts": ["Concept 1", "Concept 2", "Concept 3", "Concept 4", "Concept 5"]
    }
    
    IMPORTANT: Do NOT provide the actual answer to the question - only guidance on how to approach it.
    Focus on the process of solving/understanding, not the solution itself.
    `;

    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 1000,
      temperature: 0.2,
      system: "You are a helpful, precise chemistry tutor who answers questions accurately and provides educational hints.",
      messages: [
        { role: 'user', content: prompt }
      ],
    });

    // Extract the JSON response from the content
    const contentBlock = response.content[0];
    
    if (contentBlock.type !== 'text') {
      throw new Error("Expected text response from AI");
    }
    
    const textContent = contentBlock.text;
    const jsonMatch = textContent.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      throw new Error("Failed to parse AI response");
    }
    
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error("Error generating chemistry help:", error);
    return {
      approach: "I apologize, but I encountered an error while generating a response. Please try asking your question again.",
      hints: [
        { text: "Try simplifying your question", source: "General advice" },
        { text: "Check if your question is clearly about chemistry", source: "General advice" },
        { text: "Break complex questions into smaller parts", source: "General advice" }
      ],
      guidingQuestions: [
        "Is your question specific enough?",
        "Have you included all relevant information?"
      ],
      relatedConcepts: ["Error handling", "Question formulation", "Chemistry basics"]
    };
  }
}

/**
 * Generates a complete answer to a chemistry question when a student is struggling
 */
export async function generateCompleteAnswer(question: string): Promise<{
  answer: string;
  explanation: string;
  keyTakeaways: string[];
  commonMistakes: string[];
}> {
  try {
    const prompt = `
    You are a chemistry professor. A student has been struggling with this chemistry question despite receiving hints:
    
    "${question}"
    
    The student has requested a complete answer. Please provide:
    1. A clear, complete answer to the question
    2. A thorough explanation of the solution process
    3. 3-4 key takeaways from this problem
    4. 2-3 common mistakes students make with this type of problem
    
    Format your response as a JSON object with the following structure:
    {
      "answer": "The complete, direct answer to the question",
      "explanation": "A detailed explanation of how to solve this problem, including all steps and reasoning",
      "keyTakeaways": [
        "First key concept or learning point",
        "Second key concept or learning point",
        "Third key concept or learning point",
        "Fourth key concept or learning point"
      ],
      "commonMistakes": [
        "First common misconception or error",
        "Second common misconception or error",
        "Third common misconception or error"
      ]
    }
    `;

    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 1200,
      temperature: 0.1,
      system: "You are a helpful, precise chemistry professor who provides complete and educational answers to chemistry questions.",
      messages: [
        { role: 'user', content: prompt }
      ],
    });

    // Extract the JSON response from the content
    const contentBlock = response.content[0];
    
    if (contentBlock.type !== 'text') {
      throw new Error("Expected text response from AI");
    }
    
    const textContent = contentBlock.text;
    const jsonMatch = textContent.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      throw new Error("Failed to parse AI response");
    }
    
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error("Error generating complete answer:", error);
    return {
      answer: "I apologize, but I encountered an error while generating a complete answer. Please try asking your question again.",
      explanation: "The system is currently experiencing difficulties. Please try again later.",
      keyTakeaways: [
        "Always double-check your chemistry question for clarity",
        "Breaking down complex problems into smaller steps can help",
        "Review the fundamentals of the topic before attempting complicated problems"
      ],
      commonMistakes: [
        "Skipping important steps in the problem-solving process",
        "Misinterpreting the question requirements",
        "Applying the wrong formula or concept to the problem"
      ]
    };
  }
}

export async function evaluateChemistryAnswer(
  question: string, 
  correctAnswer: string, 
  studentAnswer: string
): Promise<{
  isCorrect: boolean;
  feedback: string;
  conceptualError?: string;
  followUpQuestion?: string;
}> {
  try {
    const prompt = `
    You are a chemistry professor evaluating a student's answer to a question.
    
    Question: "${question}"
    Correct answer: "${correctAnswer}"
    Student's answer: "${studentAnswer}"
    
    Please analyze the student's answer and provide:
    1. Whether the answer is correct or not
    2. Constructive feedback on the answer
    3. If incorrect, identify the conceptual misunderstanding
    4. A follow-up question to help the student understand better
    
    Format your response as a JSON object with the following structure:
    {
      "isCorrect": true/false,
      "feedback": "Your detailed, educational feedback here",
      "conceptualError": "Description of the conceptual error (only if incorrect)",
      "followUpQuestion": "A question to deepen understanding or correct misconceptions"
    }
    `;

    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 800,
      temperature: 0.1,
      system: "You are a helpful, precise chemistry educator who evaluates answers accurately and provides constructive feedback.",
      messages: [
        { role: 'user', content: prompt }
      ],
    });

    // Extract the JSON response from the content
    const contentBlock = response.content[0];
    
    if (contentBlock.type !== 'text') {
      throw new Error("Expected text response from AI");
    }
    
    const textContent = contentBlock.text;
    const jsonMatch = textContent.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      throw new Error("Failed to parse AI response");
    }
    
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error("Error evaluating chemistry answer:", error);
    return {
      isCorrect: false,
      feedback: "I apologize, but I encountered an error while evaluating your answer. Please try again.",
      followUpQuestion: "Could you please rephrase your answer and try again?"
    };
  }
}