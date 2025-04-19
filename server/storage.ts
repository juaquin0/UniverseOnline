import { 
  users, type User, type InsertUser,
  questions, type Question, type InsertQuestion,
  answers, type Answer, type InsertAnswer,
  hints, type Hint, type InsertHint,
  resources, type Resource, type InsertResource,
  professorRequests, type ProfessorRequest, type InsertProfessorRequest,
  questionHistory, type QuestionHistoryEntry, type InsertQuestionHistoryEntry,
  sessions, type Session, type InsertSession,
  classes, type Class, type InsertClass,
  enrollments, type Enrollment, type InsertEnrollment,
  topicRequests, type TopicRequest, type InsertTopicRequest
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";
import { randomBytes } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(userId: number, userData: Partial<Omit<User, 'id' | 'createdAt' | 'password'>>): Promise<User | undefined>;
  
  // Session operations
  createSession(userId: number): Promise<Session>;
  getSessionByToken(token: string): Promise<Session | undefined>;
  removeSession(token: string): Promise<void>;
  
  // Question history operations for logged-in users
  createQuestionHistoryEntry(entry: InsertQuestionHistoryEntry): Promise<QuestionHistoryEntry>;
  getQuestionHistoryByUserId(userId: number, limit?: number): Promise<QuestionHistoryEntry[]>;
  
  // Question operations
  createQuestion(question: InsertQuestion): Promise<Question>;
  getQuestion(id: number): Promise<Question | undefined>;
  getQuestionWithDetails(id: number): Promise<{ 
    question: Question; 
    answer?: Answer; 
    hints: Hint[];
    resources: Resource[];
  } | undefined>;
  listQuestions(limit?: number, offset?: number): Promise<Question[]>;
  listQuestionsByTopic(topic: string, limit?: number, offset?: number): Promise<Question[]>;
  incrementQuestionViews(id: number): Promise<void>;
  
  // Answer operations
  createAnswer(answer: InsertAnswer): Promise<Answer>;
  getAnswerByQuestionId(questionId: number): Promise<Answer | undefined>;
  markAnswerHelpful(id: number, helpful: boolean): Promise<void>;
  
  // Hint operations
  createHint(hint: InsertHint): Promise<Hint>;
  getHintsByQuestionId(questionId: number): Promise<Hint[]>;
  
  // Resource operations
  createResource(resource: InsertResource): Promise<Resource>;
  getResourcesByQuestionId(questionId: number): Promise<Resource[]>;
  
  // Professor request operations
  createProfessorRequest(request: InsertProfessorRequest): Promise<ProfessorRequest>;
  getProfessorRequestsByQuestionId(questionId: number): Promise<ProfessorRequest[]>;
  listProfessorRequests(resolved?: boolean): Promise<ProfessorRequest[]>;
  markProfessorRequestResolved(id: number): Promise<void>;
  
  // Analytics
  getStudentStruggleTopics(): Promise<{ topic: string; count: number }[]>;
  getMostViewedQuestions(limit?: number): Promise<Question[]>;
  
  // Class management
  createClass(classData: InsertClass): Promise<Class>;
  getClassesByProfessorId(professorId: number): Promise<Class[]>;
  getClassByCode(code: string): Promise<Class | undefined>;
  getClass(id: number): Promise<Class | undefined>;
  updateClass(id: number, data: { name?: string, description?: string }): Promise<Class | undefined>;
  
  // Enrollment management
  createEnrollment(enrollment: InsertEnrollment): Promise<Enrollment>;
  getEnrollment(studentId: number, classId: number): Promise<Enrollment | undefined>;
  getEnrollmentsByStudentId(studentId: number): Promise<(Enrollment & { class: Class })[]>;
  
  // Student management
  getStudentsByClassId(classId: number): Promise<User[]>;
  isStudentInProfessorClass(studentId: number, professorId: number): Promise<boolean>;
  
  // Student performance analytics
  getStudentStruggles(studentId: number): Promise<{ 
    topic: string; 
    questionCount: number;
  }[]>;
  getClassStruggleTopics(classId: number): Promise<{ 
    topic: string; 
    count: number; 
    percentOfStudents: number;
    averageSeverity: number;
  }[]>;
  
  // Topic request management
  createTopicRequest(request: InsertTopicRequest): Promise<TopicRequest>;
  getTopicRequestsByProfessorId(professorId: number): Promise<TopicRequest[]>;
  getTopicRequestsByClass(classId: number, professorId: number): Promise<TopicRequest[]>;
  resolveTopicRequest(id: number): Promise<void>;
  
  // Session store for express-session
  sessionStore: session.Store;
}

// Database storage implementation
export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;
  
  constructor() {
    const PostgresStore = connectPg(session);
    this.sessionStore = new PostgresStore({
      pool,
      tableName: 'session', // Changed to match our SQL file
      schemaName: 'public'  // Explicitly set schema
    });
  }
  
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, id));
      return user;
    } catch (error) {
      console.error("Database error in getUser:", error);
      // Perform a raw query to bypass schema validation errors
      const result = await db.execute(
        `SELECT id, username, password, email, full_name, is_prof, created_at 
         FROM users 
         WHERE id = $1`,
        [id]
      );
      
      if (!result.rows || result.rows.length === 0) return undefined;
      
      const row = result.rows[0];
      return {
        id: row.id,
        username: row.username,
        password: row.password,
        email: row.email,
        fullName: row.full_name,
        firstName: null, // Add default values
        lastName: null,  // Add default values
        isProf: row.is_prof,
        createdAt: row.created_at
      };
    }
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users).where(eq(users.username, username));
      return user;
    } catch (error) {
      console.error("Database error in getUserByUsername:", error);
      // Perform a raw query to bypass schema validation errors
      const result = await db.execute(
        `SELECT id, username, password, email, full_name, is_prof, created_at 
         FROM users 
         WHERE username = $1`,
        [username]
      );
      
      if (!result.rows || result.rows.length === 0) return undefined;
      
      const row = result.rows[0];
      return {
        id: row.id,
        username: row.username,
        password: row.password,
        email: row.email,
        fullName: row.full_name,
        firstName: null, // Add default values
        lastName: null,  // Add default values
        isProf: row.is_prof,
        createdAt: row.created_at
      };
    }
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users).where(eq(users.email, email));
      return user;
    } catch (error) {
      console.error("Database error in getUserByEmail:", error);
      // Perform a raw query to bypass schema validation errors
      const result = await db.execute(
        `SELECT id, username, password, email, full_name, is_prof, created_at 
         FROM users 
         WHERE email = $1`,
        [email]
      );
      
      if (!result.rows || result.rows.length === 0) return undefined;
      
      const row = result.rows[0];
      return {
        id: row.id,
        username: row.username,
        password: row.password,
        email: row.email,
        fullName: row.full_name,
        firstName: null, // Add default values
        lastName: null,  // Add default values
        isProf: row.is_prof,
        createdAt: row.created_at
      };
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }
  
  // Session methods
  async createSession(userId: number): Promise<Session> {
    const sessionToken = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Session expires after 7 days
    
    const [session] = await db.insert(sessions).values({
      userId,
      sessionToken,
      expiresAt
    }).returning();
    
    return session;
  }
  
  async getSessionByToken(token: string): Promise<Session | undefined> {
    const [session] = await db.select()
      .from(sessions)
      .where(
        and(
          eq(sessions.sessionToken, token),
          sql`${sessions.expiresAt} > NOW()`
        )
      );
    return session;
  }
  
  async removeSession(token: string): Promise<void> {
    await db.delete(sessions).where(eq(sessions.sessionToken, token));
  }
  
  // Question history methods
  async createQuestionHistoryEntry(entry: InsertQuestionHistoryEntry): Promise<QuestionHistoryEntry> {
    const [historyEntry] = await db.insert(questionHistory).values(entry).returning();
    return historyEntry;
  }
  
  async getQuestionHistoryByUserId(userId: number, limit = 20): Promise<QuestionHistoryEntry[]> {
    return await db.select()
      .from(questionHistory)
      .where(eq(questionHistory.userId, userId))
      .orderBy(desc(questionHistory.createdAt))
      .limit(limit);
  }

  // Question methods
  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const [question] = await db.insert(questions).values(insertQuestion).returning();
    return question;
  }

  async getQuestion(id: number): Promise<Question | undefined> {
    const [question] = await db.select().from(questions).where(eq(questions.id, id));
    return question;
  }

  async getQuestionWithDetails(id: number): Promise<{ 
    question: Question; 
    answer?: Answer; 
    hints: Hint[];
    resources: Resource[];
  } | undefined> {
    const question = await this.getQuestion(id);
    if (!question) return undefined;
    
    const answer = await this.getAnswerByQuestionId(id);
    const hints = await this.getHintsByQuestionId(id);
    const resources = await this.getResourcesByQuestionId(id);
    
    return {
      question,
      answer,
      hints,
      resources
    };
  }

  async listQuestions(limit = 10, offset = 0): Promise<Question[]> {
    return await db.select()
      .from(questions)
      .orderBy(desc(questions.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async listQuestionsByTopic(topic: string, limit = 10, offset = 0): Promise<Question[]> {
    if (topic === "Any topic") {
      return this.listQuestions(limit, offset);
    }
    
    return await db.select()
      .from(questions)
      .where(eq(questions.topic, topic))
      .orderBy(desc(questions.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async incrementQuestionViews(id: number): Promise<void> {
    await db
      .update(questions)
      .set({ views: sql`${questions.views} + 1` })
      .where(eq(questions.id, id));
  }

  // Answer methods
  async createAnswer(insertAnswer: InsertAnswer): Promise<Answer> {
    const [answer] = await db.insert(answers).values(insertAnswer).returning();
    return answer;
  }

  async getAnswerByQuestionId(questionId: number): Promise<Answer | undefined> {
    const [answer] = await db
      .select()
      .from(answers)
      .where(eq(answers.questionId, questionId));
    return answer;
  }

  async markAnswerHelpful(id: number, helpful: boolean): Promise<void> {
    await db
      .update(answers)
      .set({ helpful })
      .where(eq(answers.id, id));
  }

  // Hint methods
  async createHint(insertHint: InsertHint): Promise<Hint> {
    const [hint] = await db.insert(hints).values(insertHint).returning();
    return hint;
  }

  async getHintsByQuestionId(questionId: number): Promise<Hint[]> {
    return await db
      .select()
      .from(hints)
      .where(eq(hints.questionId, questionId));
  }

  // Resource methods
  async createResource(insertResource: InsertResource): Promise<Resource> {
    const [resource] = await db.insert(resources).values(insertResource).returning();
    return resource;
  }

  async getResourcesByQuestionId(questionId: number): Promise<Resource[]> {
    return await db
      .select()
      .from(resources)
      .where(eq(resources.questionId, questionId));
  }

  // Professor request methods
  async createProfessorRequest(insertRequest: InsertProfessorRequest): Promise<ProfessorRequest> {
    const [request] = await db.insert(professorRequests).values({
      ...insertRequest,
      resolved: false
    }).returning();
    return request;
  }

  async getProfessorRequestsByQuestionId(questionId: number): Promise<ProfessorRequest[]> {
    return await db
      .select()
      .from(professorRequests)
      .where(eq(professorRequests.questionId, questionId));
  }

  async listProfessorRequests(resolved = false): Promise<ProfessorRequest[]> {
    return await db
      .select()
      .from(professorRequests)
      .where(eq(professorRequests.resolved, resolved))
      .orderBy(desc(professorRequests.createdAt));
  }

  async markProfessorRequestResolved(id: number): Promise<void> {
    await db
      .update(professorRequests)
      .set({ resolved: true })
      .where(eq(professorRequests.id, id));
  }

  // Analytics methods
  async getStudentStruggleTopics(): Promise<{ topic: string; count: number }[]> {
    const result = await db
      .select({
        topic: questions.topic,
        count: sql<number>`COUNT(${professorRequests.id})`,
      })
      .from(professorRequests)
      .innerJoin(questions, eq(professorRequests.questionId, questions.id))
      .where(sql`${questions.topic} IS NOT NULL`)
      .groupBy(questions.topic)
      .orderBy(desc(sql`COUNT(${professorRequests.id})`));
      
    return result;
  }

  async getMostViewedQuestions(limit = 5): Promise<Question[]> {
    return await db
      .select()
      .from(questions)
      .orderBy(desc(questions.views))
      .limit(limit);
  }
  
  // Class management methods
  async createClass(classData: InsertClass): Promise<Class> {
    const code = randomBytes(3).toString('hex').toUpperCase();
    const [newClass] = await db.insert(classes).values({
      ...classData,
      code
    }).returning();
    return newClass;
  }
  
  async getClassesByProfessorId(professorId: number): Promise<Class[]> {
    return await db.select()
      .from(classes)
      .where(eq(classes.professorId, professorId))
      .orderBy(desc(classes.createdAt));
  }
  
  async getClassByCode(code: string): Promise<Class | undefined> {
    const [classObj] = await db.select()
      .from(classes)
      .where(eq(classes.code, code));
    return classObj;
  }
  
  async getClass(id: number): Promise<Class | undefined> {
    const [classObj] = await db.select()
      .from(classes)
      .where(eq(classes.id, id));
    return classObj;
  }
  
  async updateClass(id: number, data: { name?: string, description?: string }): Promise<Class | undefined> {
    const [updatedClass] = await db.update(classes)
      .set(data)
      .where(eq(classes.id, id))
      .returning();
    return updatedClass;
  }
  
  // Student management methods
  async getStudentsByClassId(classId: number): Promise<User[]> {
    // Get the class to find the professor ID
    const [classObj] = await db.select().from(classes).where(eq(classes.id, classId));
    if (!classObj) return [];
    
    const professorId = classObj.professorId;
    
    // Get enrolled users excluding the professor
    const enrolledUsers = await db.select({
      user: users
    })
      .from(enrollments)
      .innerJoin(users, eq(enrollments.studentId, users.id))
      .where(
        and(
          eq(enrollments.classId, classId),
          // Make sure the student is not the professor
          sql`${users.id} != ${professorId}`
        )
      );
    
    return enrolledUsers.map(item => item.user);
  }
  
  async isStudentInProfessorClass(studentId: number, professorId: number): Promise<boolean> {
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(enrollments)
      .innerJoin(classes, eq(enrollments.classId, classes.id))
      .where(
        and(
          eq(enrollments.studentId, studentId),
          eq(classes.professorId, professorId)
        )
      );
    
    return result[0].count > 0;
  }
  
  // Student analytics methods
  async getStudentStruggles(studentId: number): Promise<{ 
    topic: string; 
    questionCount: number;
  }[]> {
    // First, check if this student has any question history
    const studentQuestions = await db.select()
      .from(questionHistory)
      .where(eq(questionHistory.userId, studentId));
    
    if (studentQuestions.length === 0) {
      return [];
    }
    
    // Collect data from question history, just focusing on topics and count
    const history = await db.execute(
      `SELECT 
        qh.topic as topic, 
        COUNT(*) as question_count
      FROM question_history qh
      WHERE qh.user_id = ${studentId} AND qh.topic IS NOT NULL
      GROUP BY qh.topic
      ORDER BY question_count DESC`
    );
    
    // Map the raw results to the simplified format
    return (history.rows || []).map(row => {
      return {
        topic: String(row.topic),
        questionCount: parseInt(row.question_count) || 0
      };
    });
  }
  
  async getClassStruggleTopics(classId: number): Promise<{ 
    topic: string; 
    count: number; 
    percentOfStudents: number;
    averageSeverity: number;
  }[]> {
    // Get the class to find the professor ID
    const [classObj] = await db.select().from(classes).where(eq(classes.id, classId));
    if (!classObj) return [];
    
    const professorId = classObj.professorId;
    
    // Get total number of students in the class (excluding the professor)
    const totalStudentsResult = await db.select({ count: sql<number>`count(*)` })
      .from(enrollments)
      .innerJoin(users, eq(enrollments.studentId, users.id))
      .where(
        and(
          eq(enrollments.classId, classId),
          sql`${users.id} != ${professorId}`
        )
      );
    
    const totalStudents = parseInt(totalStudentsResult[0].count.toString());
    
    if (totalStudents === 0) {
      return [];
    }
    
    // Collect struggle data across all students in the class (excluding the professor)
    const result = await db.execute(
      `WITH class_students AS (
        SELECT e.student_id 
        FROM enrollments e
        JOIN users u ON e.student_id = u.id
        WHERE e.class_id = ${classId}
        AND u.id != ${professorId}
      ),
      struggle_data AS (
        SELECT 
          qh.topic,
          qh.user_id,
          COUNT(*) as question_count,
          COUNT(CASE WHEN qh.complete_answer IS NOT NULL THEN 1 END) as completed_with_help,
          0 as request_count
        FROM question_history qh
        WHERE qh.user_id IN (SELECT student_id FROM class_students)
          AND qh.topic IS NOT NULL
        GROUP BY qh.topic, qh.user_id
      ),
      student_counts AS (
        SELECT
          topic,
          COUNT(DISTINCT user_id) as student_count,
          SUM(question_count) as total_questions,
          SUM(completed_with_help) as total_completed_with_help,
          SUM(request_count) as total_requests
        FROM struggle_data
        GROUP BY topic
      )
      SELECT
        topic,
        student_count,
        total_questions,
        total_completed_with_help,
        total_requests,
        (student_count::float / ${totalStudents}) * 100 as percent_of_students,
        (total_completed_with_help::float / NULLIF(total_questions, 0)) * 5 as severity_score
      FROM student_counts
      ORDER BY severity_score DESC, student_count DESC`
    );
    
    // Map the raw results to the expected format
    return (result.rows || []).map(row => {
      return {
        topic: row.topic,
        count: parseInt(row.total_questions) || 0,
        percentOfStudents: parseFloat(row.percent_of_students) || 0,
        averageSeverity: parseFloat(row.severity_score) || 0
      };
    });
  }
  
  // Enrollment management methods
  async createEnrollment(enrollment: InsertEnrollment): Promise<Enrollment> {
    const [newEnrollment] = await db.insert(enrollments).values(enrollment).returning();
    return newEnrollment;
  }
  
  async getEnrollment(studentId: number, classId: number): Promise<Enrollment | undefined> {
    const [enrollment] = await db.select()
      .from(enrollments)
      .where(
        and(
          eq(enrollments.studentId, studentId),
          eq(enrollments.classId, classId)
        )
      );
    return enrollment;
  }
  
  async getEnrollmentsByStudentId(studentId: number): Promise<(Enrollment & { class: Class })[]> {
    const result = await db.select({
      enrollment: enrollments,
      class: classes
    })
      .from(enrollments)
      .innerJoin(classes, eq(enrollments.classId, classes.id))
      .where(eq(enrollments.studentId, studentId));
    
    return result.map(item => ({
      ...item.enrollment,
      class: item.class
    }));
  }
  
  // Topic request methods
  async createTopicRequest(request: InsertTopicRequest): Promise<TopicRequest> {
    const [topicRequest] = await db.insert(topicRequests).values({
      ...request,
      resolved: false
    }).returning();
    return topicRequest;
  }
  
  async getTopicRequestsByProfessorId(professorId: number): Promise<TopicRequest[]> {
    // Join with the users table to get student information
    const result = await db.select({
      id: topicRequests.id,
      studentId: topicRequests.studentId,
      professorId: topicRequests.professorId,
      classId: topicRequests.classId,
      topic: topicRequests.topic,
      description: topicRequests.description,
      resolved: topicRequests.resolved,
      createdAt: topicRequests.createdAt,
      student: users,
      class: classes
    })
      .from(topicRequests)
      .leftJoin(users, eq(topicRequests.studentId, users.id))
      .leftJoin(classes, eq(topicRequests.classId, classes.id))
      .where(eq(topicRequests.professorId, professorId))
      .orderBy(desc(topicRequests.createdAt));
    
    // Transform the results to match the TopicRequest structure
    return result.map(row => ({
      id: row.id,
      studentId: row.studentId,
      professorId: row.professorId,
      classId: row.classId,
      topic: row.topic,
      description: row.description,
      resolved: row.resolved,
      createdAt: row.createdAt,
      student: row.student ? {
        id: row.student.id,
        username: row.student.username,
        email: row.student.email,
        firstName: row.student.firstName,
        lastName: row.student.lastName,
        fullName: row.student.fullName
      } : undefined,
      class: row.class
    }));
  }
  
  async getTopicRequestsByClass(classId: number, professorId: number): Promise<TopicRequest[]> {
    // Join with the users table to get student information
    const result = await db.select({
      id: topicRequests.id,
      studentId: topicRequests.studentId,
      professorId: topicRequests.professorId,
      classId: topicRequests.classId,
      topic: topicRequests.topic,
      description: topicRequests.description,
      resolved: topicRequests.resolved,
      createdAt: topicRequests.createdAt,
      student: users,
      class: classes
    })
      .from(topicRequests)
      .leftJoin(users, eq(topicRequests.studentId, users.id))
      .leftJoin(classes, eq(topicRequests.classId, classes.id))
      .where(
        and(
          eq(topicRequests.professorId, professorId),
          eq(topicRequests.classId, classId)
        )
      )
      .orderBy(desc(topicRequests.createdAt));
    
    // Transform the results to match the TopicRequest structure
    return result.map(row => ({
      id: row.id,
      studentId: row.studentId,
      professorId: row.professorId,
      classId: row.classId,
      topic: row.topic,
      description: row.description,
      resolved: row.resolved,
      createdAt: row.createdAt,
      student: row.student ? {
        id: row.student.id,
        username: row.student.username,
        email: row.student.email,
        firstName: row.student.firstName,
        lastName: row.student.lastName,
        fullName: row.student.fullName
      } : undefined,
      class: row.class
    }));
  }
  
  async resolveTopicRequest(id: number): Promise<void> {
    await db
      .update(topicRequests)
      .set({ resolved: true })
      .where(eq(topicRequests.id, id));
  }
  
  async updateUser(userId: number, userData: Partial<Omit<User, 'id' | 'createdAt' | 'password'>>): Promise<User | undefined> {
    try {
      // Create updated user data, including calculated fullName
      const updateData: any = { ...userData };
      
      // Update fullName when firstName or lastName are updated
      if (userData.firstName !== undefined || userData.lastName !== undefined) {
        // Get current user to combine with new data
        const currentUser = await this.getUser(userId);
        if (!currentUser) return undefined;
        
        const firstName = userData.firstName !== undefined ? userData.firstName : currentUser.firstName;
        const lastName = userData.lastName !== undefined ? userData.lastName : currentUser.lastName;
        
        // Build fullName from firstName and lastName
        updateData.fullName = `${firstName || ''} ${lastName || ''}`.trim() || null;
      }
      
      // Update the user
      const [updatedUser] = await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, userId))
        .returning();
      
      return updatedUser;
    } catch (error) {
      console.error("Error updating user:", error);
      return undefined;
    }
  }
}

// In-memory storage implementation remains for reference
export class MemStorage implements IStorage {
  // ... existing MemStorage implementation ...
  sessionStore: session.Store;
  
  constructor() {
    // Creating in-memory session store
    const MemoryStore = require('memorystore')(session);
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000 // Prune expired entries every 24h
    });
    
    // Keep existing constructor code
    this.users = new Map();
    this.questions = new Map();
    this.answers = new Map();
    this.hints = new Map();
    this.resources = new Map();
    this.professorRequests = new Map();
    this.classes = new Map();
    this.enrollments = new Map();
    this.topicRequests = new Map();
    
    this.currentUserId = 1;
    this.currentQuestionId = 1;
    this.currentAnswerId = 1;
    this.currentHintId = 1;
    this.currentResourceId = 1;
    this.currentProfessorRequestId = 1;
    this.currentClassId = 1;
    this.currentEnrollmentId = 1;
    this.currentTopicRequestId = 1;
    
    // Add sample data
    this.initializeSampleData();
  }
  
  // Additional methods for new interfaces
  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => (user as any).email === email,
    );
  }
  
  async createSession(userId: number): Promise<Session> {
    // Implementation not needed for memory storage
    return {
      id: 1,
      userId,
      sessionToken: "dummy-token",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date()
    };
  }
  
  async getSessionByToken(token: string): Promise<Session | undefined> {
    // Implementation not needed for memory storage
    return undefined;
  }
  
  async removeSession(token: string): Promise<void> {
    // Implementation not needed for memory storage
  }
  
  async createQuestionHistoryEntry(entry: InsertQuestionHistoryEntry): Promise<QuestionHistoryEntry> {
    // Implementation not needed for memory storage
    return {
      id: 1,
      ...entry,
      createdAt: new Date()
    };
  }
  
  async getQuestionHistoryByUserId(userId: number, limit = 20): Promise<QuestionHistoryEntry[]> {
    // Implementation not needed for memory storage
    return [];
  }
  
  // Keep existing MemStorage methods
  private users: Map<number, User>;
  private questions: Map<number, Question>;
  private answers: Map<number, Answer>;
  private hints: Map<number, Hint>;
  private resources: Map<number, Resource>;
  private professorRequests: Map<number, ProfessorRequest>;
  private classes: Map<number, Class>;
  private enrollments: Map<number, Enrollment>;
  private topicRequests: Map<number, TopicRequest>;
  
  private currentUserId: number;
  private currentQuestionId: number;
  private currentAnswerId: number;
  private currentHintId: number;
  private currentResourceId: number;
  private currentProfessorRequestId: number;
  private currentClassId: number;
  private currentEnrollmentId: number;
  private currentTopicRequestId: number;

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const now = new Date();
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: now
    };
    this.users.set(id, user);
    return user;
  }
  
  async updateUser(userId: number, userData: Partial<Omit<User, 'id' | 'createdAt' | 'password'>>): Promise<User | undefined> {
    const user = this.users.get(userId);
    if (!user) return undefined;
    
    const updatedUser = {
      ...user,
      ...userData,
      // Make sure the fullName is kept in sync
      fullName: userData.firstName || userData.lastName ? 
        `${userData.firstName || user.firstName || ''} ${userData.lastName || user.lastName || ''}`.trim() || null 
        : user.fullName
    };
    
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  // Question methods
  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const id = this.currentQuestionId++;
    const now = new Date();
    const question: Question = {
      ...insertQuestion,
      id,
      views: 0,
      createdAt: now
    };
    this.questions.set(id, question);
    return question;
  }

  async getQuestion(id: number): Promise<Question | undefined> {
    return this.questions.get(id);
  }

  async getQuestionWithDetails(id: number): Promise<{ 
    question: Question; 
    answer?: Answer; 
    hints: Hint[];
    resources: Resource[];
  } | undefined> {
    const question = await this.getQuestion(id);
    if (!question) return undefined;
    
    const answer = await this.getAnswerByQuestionId(id);
    const hints = await this.getHintsByQuestionId(id);
    const resources = await this.getResourcesByQuestionId(id);
    
    return {
      question,
      answer,
      hints,
      resources
    };
  }

  async listQuestions(limit = 10, offset = 0): Promise<Question[]> {
    return Array.from(this.questions.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(offset, offset + limit);
  }

  async listQuestionsByTopic(topic: string, limit = 10, offset = 0): Promise<Question[]> {
    if (topic === "Any topic") {
      return this.listQuestions(limit, offset);
    }
    
    return Array.from(this.questions.values())
      .filter(q => q.topic === topic)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(offset, offset + limit);
  }

  async incrementQuestionViews(id: number): Promise<void> {
    const question = await this.getQuestion(id);
    if (question) {
      question.views += 1;
      this.questions.set(id, question);
    }
  }

  // Answer methods
  async createAnswer(insertAnswer: InsertAnswer): Promise<Answer> {
    const id = this.currentAnswerId++;
    const now = new Date();
    const answer: Answer = {
      ...insertAnswer,
      id,
      createdAt: now
    };
    this.answers.set(id, answer);
    return answer;
  }

  async getAnswerByQuestionId(questionId: number): Promise<Answer | undefined> {
    return Array.from(this.answers.values()).find(
      answer => answer.questionId === questionId
    );
  }

  async markAnswerHelpful(id: number, helpful: boolean): Promise<void> {
    const answer = this.answers.get(id);
    if (answer) {
      answer.helpful = helpful;
      this.answers.set(id, answer);
    }
  }

  // Hint methods
  async createHint(insertHint: InsertHint): Promise<Hint> {
    const id = this.currentHintId++;
    const now = new Date();
    const hint: Hint = {
      ...insertHint,
      id,
      createdAt: now
    };
    this.hints.set(id, hint);
    return hint;
  }

  async getHintsByQuestionId(questionId: number): Promise<Hint[]> {
    return Array.from(this.hints.values())
      .filter(hint => hint.questionId === questionId);
  }

  // Resource methods
  async createResource(insertResource: InsertResource): Promise<Resource> {
    const id = this.currentResourceId++;
    const now = new Date();
    const resource: Resource = {
      ...insertResource,
      id,
      createdAt: now
    };
    this.resources.set(id, resource);
    return resource;
  }

  async getResourcesByQuestionId(questionId: number): Promise<Resource[]> {
    return Array.from(this.resources.values())
      .filter(resource => resource.questionId === questionId);
  }
  
  // Class management methods
  async getClass(id: number): Promise<Class | undefined> {
    return this.classes.get(id);
  }
  
  async updateClass(id: number, data: { name?: string, description?: string }): Promise<Class | undefined> {
    const classObj = this.classes.get(id);
    if (!classObj) {
      return undefined;
    }
    
    const updatedClass = {
      ...classObj,
      ...data
    };
    
    this.classes.set(id, updatedClass);
    return updatedClass;
  }
  
  // Student management methods
  async getStudentsByClassId(classId: number): Promise<User[]> {
    // Get the class to find the professor ID
    const classObj = this.classes.get(classId);
    if (!classObj) return [];
    
    const professorId = classObj.professorId;
    
    // Get enrolled users, excluding the professor
    const enrolledStudentIds = Array.from(this.enrollments.values())
      .filter(enrollment => enrollment.classId === classId)
      .map(enrollment => enrollment.studentId);
    
    return Array.from(this.users.values())
      .filter(user => enrolledStudentIds.includes(user.id) && user.id !== professorId);
  }
  
  async isStudentInProfessorClass(studentId: number, professorId: number): Promise<boolean> {
    // Get all classes taught by the professor
    const professorClassIds = Array.from(this.classes.values())
      .filter(classObj => classObj.professorId === professorId)
      .map(classObj => classObj.id);
    
    // Check if the student is enrolled in any of those classes
    return Array.from(this.enrollments.values())
      .some(enrollment => 
        enrollment.studentId === studentId && 
        professorClassIds.includes(enrollment.classId)
      );
  }
  
  // Student analytics methods
  async getStudentStruggles(studentId: number): Promise<{ 
    topic: string; 
    questionCount: number;
  }[]> {
    // In-memory implementation doesn't track this data in detail
    // Return simulated data for demonstration purposes
    return [
      {
        topic: "Chemical Bonds",
        questionCount: 5
      },
      {
        topic: "Stoichiometry",
        questionCount: 8
      }
    ];
  }
  
  async getClassStruggleTopics(classId: number): Promise<{ 
    topic: string; 
    count: number; 
    percentOfStudents: number;
    averageSeverity: number;
  }[]> {
    // In-memory implementation doesn't track this data in detail
    // Return simulated data for demonstration purposes
    const classObj = this.classes.get(classId);
    if (!classObj) return [];
    
    const professorId = classObj.professorId;
    
    // Count enrolled students (excluding the professor)
    const enrolledStudentCount = Array.from(this.enrollments.values())
      .filter(enrollment => 
        enrollment.classId === classId && 
        enrollment.studentId !== professorId
      )
      .length;
    
    if (enrolledStudentCount === 0) {
      return [];
    }
    
    return [
      {
        topic: "Chemical Bonds",
        count: 15,
        percentOfStudents: 60,
        averageSeverity: 3.2
      },
      {
        topic: "Stoichiometry",
        count: 22,
        percentOfStudents: 80,
        averageSeverity: 4.7
      }
    ];
  }

  // Professor request methods
  async createProfessorRequest(insertRequest: InsertProfessorRequest): Promise<ProfessorRequest> {
    const id = this.currentProfessorRequestId++;
    const now = new Date();
    const request: ProfessorRequest = {
      ...insertRequest,
      id,
      resolved: false,
      createdAt: now
    };
    this.professorRequests.set(id, request);
    return request;
  }

  async getProfessorRequestsByQuestionId(questionId: number): Promise<ProfessorRequest[]> {
    return Array.from(this.professorRequests.values())
      .filter(request => request.questionId === questionId);
  }

  async listProfessorRequests(resolved = false): Promise<ProfessorRequest[]> {
    return Array.from(this.professorRequests.values())
      .filter(request => request.resolved === resolved)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async markProfessorRequestResolved(id: number): Promise<void> {
    const request = this.professorRequests.get(id);
    if (request) {
      request.resolved = true;
      this.professorRequests.set(id, request);
    }
  }

  // Analytics methods
  async getStudentStruggleTopics(): Promise<{ topic: string; count: number }[]> {
    const topicCounts = new Map<string, number>();
    
    for (const request of this.professorRequests.values()) {
      const question = this.questions.get(request.questionId);
      if (question && question.topic) {
        const currentCount = topicCounts.get(question.topic) || 0;
        topicCounts.set(question.topic, currentCount + 1);
      }
    }
    
    return Array.from(topicCounts.entries())
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count);
  }

  async getMostViewedQuestions(limit = 5): Promise<Question[]> {
    return Array.from(this.questions.values())
      .sort((a, b) => b.views - a.views)
      .slice(0, limit);
  }

  // Class management methods
  async createClass(insertClass: InsertClass): Promise<Class> {
    const id = this.currentClassId++;
    const now = new Date();
    const classObj: Class = {
      ...insertClass,
      id,
      createdAt: now
    };
    this.classes.set(id, classObj);
    return classObj;
  }

  async getClassesByProfessorId(professorId: number): Promise<Class[]> {
    return Array.from(this.classes.values())
      .filter(c => c.professorId === professorId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getClassByCode(code: string): Promise<Class | undefined> {
    return Array.from(this.classes.values())
      .find(c => c.code === code);
  }

  // Enrollment methods
  async createEnrollment(insertEnrollment: InsertEnrollment): Promise<Enrollment> {
    const id = this.currentEnrollmentId++;
    const now = new Date();
    const enrollment: Enrollment = {
      ...insertEnrollment,
      id,
      createdAt: now
    };
    this.enrollments.set(id, enrollment);
    return enrollment;
  }

  async getEnrollment(studentId: number, classId: number): Promise<Enrollment | undefined> {
    return Array.from(this.enrollments.values())
      .find(e => e.studentId === studentId && e.classId === classId);
  }

  async getEnrollmentsByStudentId(studentId: number): Promise<(Enrollment & { class: Class })[]> {
    const enrollments = Array.from(this.enrollments.values())
      .filter(e => e.studentId === studentId);
    
    return enrollments.map(enrollment => {
      const classObj = this.classes.get(enrollment.classId);
      if (!classObj) {
        throw new Error(`Class not found for enrollment: ${enrollment.id}`);
      }
      return {
        ...enrollment,
        class: classObj
      };
    });
  }

  // Topic request methods
  async createTopicRequest(insertRequest: InsertTopicRequest): Promise<TopicRequest> {
    const id = this.currentTopicRequestId++;
    const now = new Date();
    const topicRequest: TopicRequest = {
      ...insertRequest,
      id,
      resolved: false,
      createdAt: now
    };
    this.topicRequests.set(id, topicRequest);
    return topicRequest;
  }

  async getTopicRequestsByProfessorId(professorId: number): Promise<TopicRequest[]> {
    return Array.from(this.topicRequests.values())
      .filter(tr => tr.professorId === professorId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  async getTopicRequestsByClass(classId: number, professorId: number): Promise<TopicRequest[]> {
    return Array.from(this.topicRequests.values())
      .filter(tr => tr.professorId === professorId && tr.classId === classId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  async resolveTopicRequest(id: number): Promise<void> {
    const request = this.topicRequests.get(id);
    if (request) {
      request.resolved = true;
      this.topicRequests.set(id, request);
    }
  }

  // Initialize sample data
  private initializeSampleData() {
    // Create sample users
    const student = {
      username: "student",
      password: "password123",
      email: "student@example.com",
      firstName: "Sample",
      lastName: "Student",
      fullName: "Sample Student",
      isProf: false,
    };
    
    const professor = {
      username: "professor",
      password: "password123",
      email: "professor@example.com",
      firstName: "Sample",
      lastName: "Professor",
      fullName: "Sample Professor",
      isProf: true,
    };
    
    this.createUser(student as any);
    this.createUser(professor as any);
    
    // Create sample class
    const sampleClass = {
      professorId: 2, // Professor user ID
      name: "Introduction to Chemistry",
      description: "An introductory course covering basic chemistry concepts",
      code: "CHEM101"
    };
    
    this.createClass(sampleClass as any).then(classObj => {
      // Create sample enrollment
      this.createEnrollment({
        studentId: 1, // Student user ID
        classId: classObj.id
      });
    });
    
    // Create sample topic requests
    const sampleTopicRequests = [
      {
        studentId: 1,
        professorId: 2,
        topic: "Organic Chemistry",
        description: "I'm struggling with reactions involving carbon rings"
      },
      {
        studentId: 1,
        professorId: 2,
        topic: "Balancing Equations",
        description: "Need help with understanding redox reactions"
      }
    ];
    
    sampleTopicRequests.forEach(request => {
      this.createTopicRequest(request as any);
    });

    // Create sample questions, answers, hints, and resources
    const sampleQuestions = [
      {
        userId: 1,
        text: "What is the difference between an atom and a molecule?",
        topic: "Atomic Structure"
      },
      {
        userId: 1,
        text: "How does electron configuration determine chemical properties?",
        topic: "Atomic Structure" 
      },
      {
        userId: 1,
        text: "What determines the polarity of a molecule?",
        topic: "Chemical Bonding"
      },
      {
        userId: 1,
        text: "How does molecular shape affect physical properties?",
        topic: "Molecular Structure"
      }
    ];

    // Add the questions
    sampleQuestions.forEach(async (q) => {
      const question = await this.createQuestion(q);
      
      // Create answer for first question (atom vs molecule)
      if (question.id === 1) {
        await this.createAnswer({
          questionId: question.id,
          text: "An atom is the smallest unit of a chemical element that retains the chemical properties of that element. It consists of a nucleus (containing protons and neutrons) surrounded by electrons.\n\nA molecule is formed when two or more atoms bond together chemically. It is the smallest unit of a compound that retains the chemical properties of that compound.\n\nKey differences:\n- **Composition:** Atoms are single units of elements; molecules are combinations of atoms.\n- **Size:** Molecules are larger than atoms.\n- **Chemical Properties:** Molecules have different properties from their constituent atoms."
        });
        
        // Add hints
        await this.createHint({
          questionId: question.id,
          textbookTitle: "General Chemistry: Principles and Modern Applications (11th Ed.)",
          textbookChapter: "Chapter 2",
          textbookSection: "Section 2.3: Atoms, Molecules, and Ions",
          link: "https://example.com/textbook1"
        });
        
        await this.createHint({
          questionId: question.id,
          textbookTitle: "Chemistry: The Central Science (14th Ed.)",
          textbookChapter: "Chapter 1",
          textbookSection: "Section 1.4: Introduction to Chemistry",
          link: "https://example.com/textbook2"
        });
        
        // Add resources
        await this.createResource({
          questionId: question.id,
          title: "Video Tutorial: Atoms vs. Molecules Explained",
          type: "video",
          description: "Comprehensive explanation of atoms vs molecules with visual aids",
          link: "https://example.com/video1",
          duration: "6:42"
        });
        
        await this.createResource({
          questionId: question.id,
          title: "3D Interactive Molecular Viewer",
          type: "interactive",
          description: "Compare atom and molecule structures in 3D space",
          link: "https://example.com/interactive1",
          duration: ""
        });
      } else {
        // Create placeholders for other questions
        await this.createAnswer({
          questionId: question.id,
          text: `Answer for question: ${question.text}`
        });
        
        await this.createHint({
          questionId: question.id,
          textbookTitle: "General Chemistry Textbook",
          textbookChapter: `Chapter on ${question.topic}`,
          textbookSection: "Relevant section",
          link: `https://example.com/textbook/${question.id}`
        });
      }

      // Increment views to have some variety
      for (let i = 0; i < question.id * 20; i++) {
        await this.incrementQuestionViews(question.id);
      }
    });
  }
}

// Change to use the database storage
export const storage = new DatabaseStorage();
