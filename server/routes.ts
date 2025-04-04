import express, { type Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { CHEMISTRY_TOPICS } from "@shared/schema";
import { generateChemistryHelp, generateCompleteAnswer } from "./aiHelper";

export async function registerRoutes(app: Express): Promise<Server> {
  const apiRouter = express.Router();
  
  // AI-powered help routes
  apiRouter.post('/ai/question-help', async (req: Request, res: Response) => {
    try {
      const { question } = req.body;
      
      if (!question || typeof question !== 'string') {
        return res.status(400).json({ message: 'Invalid question format' });
      }
      
      const aiResponse = await generateChemistryHelp(question);
      res.json(aiResponse);
    } catch (error) {
      console.error('Error in AI question help:', error);
      res.status(500).json({ 
        message: 'Failed to generate AI response',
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
      });
    }
  });
  
  apiRouter.post('/ai/complete-answer', async (req: Request, res: Response) => {
    try {
      const { question } = req.body;
      
      if (!question || typeof question !== 'string') {
        return res.status(400).json({ message: 'Invalid question format' });
      }
      
      const completeAnswer = await generateCompleteAnswer(question);
      res.json(completeAnswer);
    } catch (error) {
      console.error('Error in generating complete answer:', error);
      res.status(500).json({ 
        message: 'Failed to generate complete answer',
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
      });
    }
  });
  
  // Helper routes
  apiRouter.get('/topics', async (_req: Request, res: Response) => {
    res.json(CHEMISTRY_TOPICS);
  });
  
  app.use('/api', apiRouter);
  
  const httpServer = createServer(app);
  return httpServer;
}
