import express, { type Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertQuestionSchema, 
  insertAnswerSchema, 
  insertProfessorRequestSchema, 
  CHEMISTRY_TOPICS
} from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import { generateChemistryHelp, evaluateChemistryAnswer, generateCompleteAnswer } from "./aiHelper";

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
  
  apiRouter.post('/ai/evaluate-answer', async (req: Request, res: Response) => {
    try {
      const { question, correctAnswer, studentAnswer } = req.body;
      
      if (!question || !correctAnswer || !studentAnswer || 
          typeof question !== 'string' || 
          typeof correctAnswer !== 'string' || 
          typeof studentAnswer !== 'string') {
        return res.status(400).json({ message: 'Invalid request format' });
      }
      
      const evaluation = await evaluateChemistryAnswer(question, correctAnswer, studentAnswer);
      res.json(evaluation);
    } catch (error) {
      console.error('Error in AI answer evaluation:', error);
      res.status(500).json({ message: 'Failed to evaluate answer' });
    }
  });
  
  // User routes
  apiRouter.post('/users', async (req: Request, res: Response) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByUsername(userData.username);
      
      if (existingUser) {
        return res.status(409).json({ message: "Username already exists" });
      }
      
      const user = await storage.createUser(userData);
      const { password, ...userWithoutPassword } = user;
      
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      if (error instanceof Error) {
        const validationError = fromZodError(error);
        res.status(400).json({ message: validationError.message });
      } else {
        res.status(500).json({ message: "Failed to create user" });
      }
    }
  });
  
  // Question routes
  apiRouter.get('/questions', async (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      const topic = req.query.topic as string;
      
      let questions;
      if (topic && topic !== "Any topic") {
        questions = await storage.listQuestionsByTopic(topic, limit, offset);
      } else {
        questions = await storage.listQuestions(limit, offset);
      }
      
      res.json(questions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });
  
  apiRouter.get('/topics', async (_req: Request, res: Response) => {
    res.json(CHEMISTRY_TOPICS);
  });
  
  apiRouter.post('/questions', async (req: Request, res: Response) => {
    try {
      const questionData = insertQuestionSchema.parse(req.body);
      const question = await storage.createQuestion(questionData);
      res.status(201).json(question);
    } catch (error) {
      if (error instanceof Error) {
        const validationError = fromZodError(error);
        res.status(400).json({ message: validationError.message });
      } else {
        res.status(500).json({ message: "Failed to create question" });
      }
    }
  });
  
  apiRouter.get('/questions/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const questionWithDetails = await storage.getQuestionWithDetails(id);
      
      if (!questionWithDetails) {
        return res.status(404).json({ message: "Question not found" });
      }
      
      // Increment view count
      await storage.incrementQuestionViews(id);
      
      res.json(questionWithDetails);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch question" });
    }
  });
  
  // Answer routes
  apiRouter.post('/answers', async (req: Request, res: Response) => {
    try {
      const answerData = insertAnswerSchema.parse(req.body);
      
      // Check if question exists
      const question = await storage.getQuestion(answerData.questionId);
      if (!question) {
        return res.status(404).json({ message: "Question not found" });
      }
      
      // Check if answer already exists for this question
      const existingAnswer = await storage.getAnswerByQuestionId(answerData.questionId);
      if (existingAnswer) {
        return res.status(409).json({ message: "Answer already exists for this question" });
      }
      
      const answer = await storage.createAnswer(answerData);
      res.status(201).json(answer);
    } catch (error) {
      if (error instanceof Error) {
        const validationError = fromZodError(error);
        res.status(400).json({ message: validationError.message });
      } else {
        res.status(500).json({ message: "Failed to create answer" });
      }
    }
  });
  
  apiRouter.patch('/answers/:id/helpful', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const helpful = req.body.helpful;
      
      if (typeof helpful !== 'boolean') {
        return res.status(400).json({ message: "Helpful status must be a boolean" });
      }
      
      await storage.markAnswerHelpful(id, helpful);
      res.json({ message: "Answer feedback updated" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update answer feedback" });
    }
  });
  
  // Professor request routes
  apiRouter.post('/professor-requests', async (req: Request, res: Response) => {
    try {
      const requestData = insertProfessorRequestSchema.parse(req.body);
      
      // Check if question exists
      const question = await storage.getQuestion(requestData.questionId);
      if (!question) {
        return res.status(404).json({ message: "Question not found" });
      }
      
      const professorRequest = await storage.createProfessorRequest(requestData);
      res.status(201).json(professorRequest);
    } catch (error) {
      if (error instanceof Error) {
        const validationError = fromZodError(error);
        res.status(400).json({ message: validationError.message });
      } else {
        res.status(500).json({ message: "Failed to create professor request" });
      }
    }
  });
  
  apiRouter.get('/professor-requests', async (req: Request, res: Response) => {
    try {
      const resolved = req.query.resolved === 'true';
      const requests = await storage.listProfessorRequests(resolved);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch professor requests" });
    }
  });
  
  apiRouter.patch('/professor-requests/:id/resolve', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await storage.markProfessorRequestResolved(id);
      res.json({ message: "Professor request marked as resolved" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update professor request" });
    }
  });
  
  // Analytics routes
  apiRouter.get('/analytics/struggle-topics', async (_req: Request, res: Response) => {
    try {
      const struggleTopics = await storage.getStudentStruggleTopics();
      res.json(struggleTopics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch struggle topics" });
    }
  });
  
  apiRouter.get('/analytics/popular-questions', async (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;
      const popularQuestions = await storage.getMostViewedQuestions(limit);
      res.json(popularQuestions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch popular questions" });
    }
  });
  
  app.use('/api', apiRouter);
  
  const httpServer = createServer(app);
  return httpServer;
}
