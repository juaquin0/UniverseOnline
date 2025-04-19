import express, { type Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertQuestionSchema, 
  insertAnswerSchema, 
  insertProfessorRequestSchema, 
  insertQuestionHistorySchema,
  insertClassSchema,
  insertEnrollmentSchema,
  insertTopicRequestSchema,
  CHEMISTRY_TOPICS
} from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import { generateChemistryHelp, evaluateChemistryAnswer, generateCompleteAnswer } from "./aiHelper";
import passport from "passport";
import { setupAuth, isAuthenticated, hashPassword, isProfessor } from "./auth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  setupAuth(app);
  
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
  
  // Auth routes
  // Register route
  apiRouter.post('/auth/register', async (req: Request, res: Response, next: NextFunction) => {
    try {
      // We're going to validate these fields manually
      const { 
        username, 
        email, 
        password, 
        confirmPassword, 
        firstName, 
        lastName, 
        isProf 
      } = req.body;
      
      // Basic validation
      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({ message: "Email, password, first name, and last name are required" });
      }
      
      if (password !== confirmPassword) {
        return res.status(400).json({ message: "Passwords don't match" });
      }
      
      // Generate username if not provided
      let generatedUsername = username || 
        (email.split('@')[0].toLowerCase() + Math.floor(Math.random() * 1000));
      
      // Check if user exists
      const existingUsername = await storage.getUserByUsername(generatedUsername);
      if (existingUsername) {
        // If generated username exists, create a more unique one
        generatedUsername = email.split('@')[0].toLowerCase() + Math.floor(Math.random() * 10000);
      }
      
      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(409).json({ message: "Email already exists" });
      }
      
      // Hash password
      const hashedPassword = await hashPassword(password);
      
      // Build fullName from firstName and lastName for backward compatibility
      const fullName = `${firstName} ${lastName}`.trim();

      const user = await storage.createUser({
        username: generatedUsername,
        email,
        password: hashedPassword,
        firstName: firstName,
        lastName: lastName,
        fullName, // Keep for backward compatibility
        isProf: isProf || false
      });
      
      // Log user in automatically
      req.login(user, (err) => {
        if (err) return next(err);
        
        // Return user without password
        const { password, ...userWithoutPassword } = user;
        res.status(201).json(userWithoutPassword);
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Failed to register user" });
    }
  });
  
  // Login route
  apiRouter.post('/auth/login', (req: Request, res: Response, next: NextFunction) => {
    passport.authenticate('local', (err: Error, user: any, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info.message || "Invalid credentials" });
      
      req.login(user, (err) => {
        if (err) return next(err);
        
        // Return user without password
        const { password, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
      });
    })(req, res, next);
  });
  
  // Logout route
  apiRouter.post('/auth/logout', (req: Request, res: Response, next: NextFunction) => {
    req.logout((err) => {
      if (err) return next(err);
      res.status(200).json({ message: "Logged out successfully" });
    });
  });
  
  // Get current user
  apiRouter.get('/auth/user', (req: Request, res: Response) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    // Return user without password
    const { password, ...userWithoutPassword } = req.user as any;
    res.json(userWithoutPassword);
  });
  
  // Update user profile
  apiRouter.patch('/auth/profile', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any).id;
      const { firstName, lastName, email } = req.body;
      
      // Validate email format
      if (email && !email.includes('@')) {
        return res.status(400).json({ message: "Invalid email format" });
      }
      
      // Check if email is already taken by another user
      if (email && email !== (req.user as any).email) {
        const existingUser = await storage.getUserByEmail(email);
        if (existingUser && existingUser.id !== userId) {
          return res.status(409).json({ message: "Email is already in use" });
        }
      }
      
      // Update user profile
      const updatedUser = await storage.updateUser(userId, {
        firstName: firstName || null,
        lastName: lastName || null,
        email: email || (req.user as any).email
      });
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Update the session user
      req.login(updatedUser, (err) => {
        if (err) return res.status(500).json({ message: "Failed to update session" });
        
        // Return user without password
        const { password, ...userWithoutPassword } = updatedUser;
        res.json(userWithoutPassword);
      });
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });
  
  // Question history routes
  apiRouter.post('/question-history', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { question, topic, aiResponse, completeAnswer } = req.body;
      
      if (!question || !aiResponse) {
        return res.status(400).json({ message: "Question and AI response are required" });
      }
      
      const historyEntry = await storage.createQuestionHistoryEntry({
        userId: (req.user as any).id,
        question,
        topic: topic || null,
        aiResponse,
        completeAnswer: completeAnswer || null
      });
      
      res.status(201).json(historyEntry);
    } catch (error) {
      console.error('Error saving question history:', error);
      res.status(500).json({ message: "Failed to save question history" });
    }
  });
  
  apiRouter.get('/question-history', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const history = await storage.getQuestionHistoryByUserId((req.user as any).id, limit);
      res.json(history);
    } catch (error) {
      console.error('Error fetching question history:', error);
      res.status(500).json({ message: "Failed to fetch question history" });
    }
  });
  
  // User routes
  apiRouter.post('/users', async (req: Request, res: Response) => {
    try {
      // We're going to validate these fields manually for more control
      const { 
        username, 
        email, 
        password,
        confirmPassword,
        firstName,
        lastName,
        isProf 
      } = req.body;
      
      // Basic validation
      if (!username || !email || !password) {
        return res.status(400).json({ message: "Username, email, and password are required" });
      }
      
      if (password !== confirmPassword) {
        return res.status(400).json({ message: "Passwords don't match" });
      }
      
      const existingUser = await storage.getUserByUsername(username);
      
      if (existingUser) {
        return res.status(409).json({ message: "Username already exists" });
      }
      
      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(409).json({ message: "Email already exists" });
      }
      
      // Hash password
      const hashedPassword = await hashPassword(password);
      
      // Build fullName from firstName and lastName for backward compatibility
      const fullName = `${firstName || ''} ${lastName || ''}`.trim() || null;
      
      const user = await storage.createUser({
        username,
        email,
        password: hashedPassword,
        firstName: firstName || null, 
        lastName: lastName || null,
        fullName,
        isProf: isProf || false
      });
      
      const { password: _, ...userWithoutPassword } = user;
      
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      console.error("User creation error:", error);
      res.status(500).json({ message: "Failed to create user" });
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
  
  apiRouter.get('/analytics/class/:classId/struggle-topics', isProfessor, async (req: Request, res: Response) => {
    try {
      const classId = parseInt(req.params.classId);
      if (isNaN(classId)) {
        return res.status(400).json({ message: "Invalid class ID" });
      }
      
      // Make sure the professor owns this class
      const classObj = await storage.getClass(classId);
      if (!classObj || classObj.professorId !== (req.user as any).id) {
        return res.status(403).json({ message: "Not authorized to access this class" });
      }
      
      const struggleTopics = await storage.getClassStruggleTopics(classId);
      res.json(struggleTopics);
    } catch (error) {
      console.error('Error fetching class struggle topics:', error);
      res.status(500).json({ message: "Failed to fetch class struggle topics" });
    }
  });
  
  apiRouter.get('/analytics/class/:classId/students', isProfessor, async (req: Request, res: Response) => {
    try {
      const classId = parseInt(req.params.classId);
      if (isNaN(classId)) {
        return res.status(400).json({ message: "Invalid class ID" });
      }
      
      // Make sure the professor owns this class
      const classObj = await storage.getClass(classId);
      if (!classObj || classObj.professorId !== (req.user as any).id) {
        return res.status(403).json({ message: "Not authorized to access this class" });
      }
      
      const students = await storage.getStudentsByClassId(classId);
      res.json(students);
    } catch (error) {
      console.error('Error fetching students for class:', error);
      res.status(500).json({ message: "Failed to fetch students for class" });
    }
  });
  
  apiRouter.get('/analytics/student/:studentId/struggles', isProfessor, async (req: Request, res: Response) => {
    try {
      const studentId = parseInt(req.params.studentId);
      if (isNaN(studentId)) {
        return res.status(400).json({ message: "Invalid student ID" });
      }
      
      // Verify this student is enrolled in one of the professor's classes
      const professorId = (req.user as any).id;
      const studentIsInProfessorClass = await storage.isStudentInProfessorClass(studentId, professorId);
      
      if (!studentIsInProfessorClass) {
        return res.status(403).json({ message: "Not authorized to access this student's data" });
      }
      
      const struggles = await storage.getStudentStruggles(studentId);
      res.json(struggles);
    } catch (error) {
      console.error('Error fetching student struggles:', error);
      res.status(500).json({ message: "Failed to fetch student struggles" });
    }
  });
  
  apiRouter.get('/analytics/student/:studentId/questions', isProfessor, async (req: Request, res: Response) => {
    try {
      const studentId = parseInt(req.params.studentId);
      if (isNaN(studentId)) {
        return res.status(400).json({ message: "Invalid student ID" });
      }
      
      // Verify this student is enrolled in one of the professor's classes
      const professorId = (req.user as any).id;
      const studentIsInProfessorClass = await storage.isStudentInProfessorClass(studentId, professorId);
      
      if (!studentIsInProfessorClass) {
        return res.status(403).json({ message: "Not authorized to access this student's data" });
      }
      
      // Get the student's question history
      const questions = await storage.getQuestionHistoryByUserId(studentId, 100);
      res.json(questions);
    } catch (error) {
      console.error('Error fetching student questions:', error);
      res.status(500).json({ message: "Failed to fetch student questions" });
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
  
  // Helper function to generate random class codes
  function generateClassCode(): string {
    const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed similar looking characters
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return code;
  }
  
  // Class management routes
  apiRouter.post('/classes', isProfessor, async (req: Request, res: Response) => {
    try {
      const classData = { 
        ...req.body, 
        professorId: (req.user as any).id,
        code: generateClassCode()
      };
      const newClass = await storage.createClass(classData);
      res.status(201).json(newClass);
    } catch (error) {
      console.error('Error creating class:', error);
      res.status(500).json({ message: 'Error creating class' });
    }
  });

  apiRouter.get('/classes', isAuthenticated, async (req: Request, res: Response) => {
    try {
      if ((req.user as any).isProf) {
        // If professor, return classes they created
        const classes = await storage.getClassesByProfessorId((req.user as any).id);
        res.json(classes);
      } else {
        // If student, return classes they're enrolled in
        const enrollments = await storage.getEnrollmentsByStudentId((req.user as any).id);
        res.json(enrollments);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
      res.status(500).json({ message: 'Error fetching classes' });
    }
  });
  
  apiRouter.get('/classes/:id', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const classId = parseInt(req.params.id);
      if (isNaN(classId)) {
        return res.status(400).json({ message: 'Invalid class ID' });
      }
      
      const classObj = await storage.getClass(classId);
      
      if (!classObj) {
        return res.status(404).json({ message: 'Class not found' });
      }
      
      // Check if user has access to this class
      if ((req.user as any).isProf) {
        // Professors can only access their own classes
        if (classObj.professorId !== (req.user as any).id) {
          return res.status(403).json({ message: 'Not authorized to access this class' });
        }
      } else {
        // Students can only access classes they're enrolled in
        const enrollment = await storage.getEnrollment((req.user as any).id, classId);
        if (!enrollment) {
          return res.status(403).json({ message: 'Not enrolled in this class' });
        }
      }
      
      res.json(classObj);
    } catch (error) {
      console.error('Error fetching class:', error);
      res.status(500).json({ message: 'Error fetching class' });
    }
  });
  
  // Update class details (name, description)
  apiRouter.patch('/classes/:id', isProfessor, async (req: Request, res: Response) => {
    try {
      const classId = parseInt(req.params.id);
      if (isNaN(classId)) {
        return res.status(400).json({ message: 'Invalid class ID' });
      }
      
      const { name, description } = req.body;
      if (!name && description === undefined) {
        return res.status(400).json({ message: 'No update data provided' });
      }
      
      // Get the class to check permissions
      const classObj = await storage.getClass(classId);
      if (!classObj) {
        return res.status(404).json({ message: 'Class not found' });
      }
      
      // Ensure the professor owns this class
      if (classObj.professorId !== (req.user as any).id) {
        return res.status(403).json({ message: 'Not authorized to update this class' });
      }
      
      // Update the class
      const updateData: { name?: string; description?: string } = {};
      if (name) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      
      const updatedClass = await storage.updateClass(classId, updateData);
      res.json(updatedClass);
    } catch (error) {
      console.error('Error updating class:', error);
      res.status(500).json({ message: 'Error updating class' });
    }
  });

  apiRouter.post('/enroll', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { classCode } = req.body;
      if (!classCode) {
        return res.status(400).json({ message: 'Class code is required' });
      }

      // Find class by code
      const classObj = await storage.getClassByCode(classCode);
      if (!classObj) {
        return res.status(404).json({ message: 'Invalid class code' });
      }

      // Check if already enrolled
      const existingEnrollment = await storage.getEnrollment((req.user as any).id, classObj.id);
      if (existingEnrollment) {
        return res.status(400).json({ message: 'Already enrolled in this class' });
      }

      // Create enrollment
      const enrollment = await storage.createEnrollment({
        studentId: (req.user as any).id,
        classId: classObj.id
      });

      res.status(201).json(enrollment);
    } catch (error) {
      console.error('Error enrolling in class:', error);
      res.status(500).json({ message: 'Error enrolling in class' });
    }
  });

  // Topic request endpoints for students
  apiRouter.post('/topic-requests', isAuthenticated, async (req: Request, res: Response) => {
    try {
      if (!req.body.professorId) {
        return res.status(400).json({ message: 'Professor ID is required' });
      }
      
      if (!req.body.classId) {
        return res.status(400).json({ message: 'Class ID is required' });
      }
      
      const topicRequest = {
        ...req.body,
        studentId: (req.user as any).id
      };
      
      const newRequest = await storage.createTopicRequest(topicRequest);
      res.status(201).json(newRequest);
    } catch (error) {
      console.error('Error creating topic request:', error);
      res.status(500).json({ message: 'Error creating topic request' });
    }
  });

  apiRouter.get('/topic-requests', isProfessor, async (req: Request, res: Response) => {
    try {
      // If a specific classId is provided, filter by that
      const classId = req.query.classId ? parseInt(req.query.classId as string) : null;
      
      if (classId && !isNaN(classId)) {
        const requests = await storage.getTopicRequestsByClass(classId, (req.user as any).id);
        res.json(requests);
      } else {
        // Otherwise return all topic requests for the professor
        const requests = await storage.getTopicRequestsByProfessorId((req.user as any).id);
        res.json(requests);
      }
    } catch (error) {
      console.error('Error fetching topic requests:', error);
      res.status(500).json({ message: 'Error fetching topic requests' });
    }
  });
  
  apiRouter.patch('/topic-requests/:id/resolve', isProfessor, async (req: Request, res: Response) => {
    try {
      const requestId = parseInt(req.params.id);
      await storage.resolveTopicRequest(requestId);
      res.json({ message: "Topic request marked as resolved" });
    } catch (error) {
      console.error('Error resolving topic request:', error);
      res.status(500).json({ message: 'Error resolving topic request' });
    }
  });
  
  app.use('/api', apiRouter);
  
  const httpServer = createServer(app);
  return httpServer;
}
