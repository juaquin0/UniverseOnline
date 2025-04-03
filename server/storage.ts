import { 
  users, type User, type InsertUser,
  questions, type Question, type InsertQuestion,
  answers, type Answer, type InsertAnswer,
  hints, type Hint, type InsertHint,
  resources, type Resource, type InsertResource,
  professorRequests, type ProfessorRequest, type InsertProfessorRequest
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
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
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private questions: Map<number, Question>;
  private answers: Map<number, Answer>;
  private hints: Map<number, Hint>;
  private resources: Map<number, Resource>;
  private professorRequests: Map<number, ProfessorRequest>;
  
  private currentUserId: number;
  private currentQuestionId: number;
  private currentAnswerId: number;
  private currentHintId: number;
  private currentResourceId: number;
  private currentProfessorRequestId: number;

  constructor() {
    this.users = new Map();
    this.questions = new Map();
    this.answers = new Map();
    this.hints = new Map();
    this.resources = new Map();
    this.professorRequests = new Map();
    
    this.currentUserId = 1;
    this.currentQuestionId = 1;
    this.currentAnswerId = 1;
    this.currentHintId = 1;
    this.currentResourceId = 1;
    this.currentProfessorRequestId = 1;
    
    // Add sample data
    this.initializeSampleData();
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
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

  // Initialize sample data
  private initializeSampleData() {
    // Create sample users
    const student = {
      username: "student",
      password: "password123",
      isProf: false,
    };
    
    const professor = {
      username: "professor",
      password: "password123",
      isProf: true,
    };
    
    this.createUser(student);
    this.createUser(professor);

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

export const storage = new MemStorage();
