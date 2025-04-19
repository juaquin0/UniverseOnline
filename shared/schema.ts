import { pgTable, text, serial, integer, boolean, timestamp, json, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  fullName: text("full_name"), // Keep for backward compatibility
  isProf: boolean("is_prof").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  questionHistory: many(questionHistory),
  questions: many(questions)
}));

// Session table needed for authentication
export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  sessionToken: text("session_token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Table to track user's question history
export const questionHistory = pgTable("question_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  question: text("question").notNull(),
  topic: text("topic"),
  aiResponse: json("ai_response").notNull(), // Store the structured AI response
  completeAnswer: json("complete_answer"), // Store the complete answer if requested
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const questionHistoryRelations = relations(questionHistory, ({ one }) => ({
  user: one(users, {
    fields: [questionHistory.userId],
    references: [users.id],
  }),
}));

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  text: text("text").notNull(),
  topic: text("topic"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  views: integer("views").default(0).notNull(),
});

export const questionsRelations = relations(questions, ({ one, many }) => ({
  user: one(users, {
    fields: [questions.userId],
    references: [users.id],
  }),
  answers: many(answers),
  hints: many(hints),
  resources: many(resources),
  professorRequests: many(professorRequests),
}));

export const answers = pgTable("answers", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id").references(() => questions.id).notNull(),
  text: text("text").notNull(),
  helpful: boolean("helpful"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const answersRelations = relations(answers, ({ one }) => ({
  question: one(questions, {
    fields: [answers.questionId],
    references: [questions.id],
  }),
}));

export const hints = pgTable("hints", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id").references(() => questions.id).notNull(),
  textbookTitle: text("textbook_title").notNull(),
  textbookChapter: text("textbook_chapter").notNull(),
  textbookSection: text("textbook_section").notNull(),
  link: text("link"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const hintsRelations = relations(hints, ({ one }) => ({
  question: one(questions, {
    fields: [hints.questionId],
    references: [questions.id],
  }),
}));

export const resources = pgTable("resources", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id").references(() => questions.id).notNull(),
  title: text("title").notNull(),
  type: text("type").notNull(), // video, interactive, etc.
  description: text("description"),
  link: text("link"),
  duration: text("duration"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const resourcesRelations = relations(resources, ({ one }) => ({
  question: one(questions, {
    fields: [resources.questionId],
    references: [questions.id],
  }),
}));

export const professorRequests = pgTable("professor_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  questionId: integer("question_id").references(() => questions.id).notNull(),
  description: text("description").notNull(),
  anonymous: boolean("anonymous").default(false).notNull(),
  resolved: boolean("resolved").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const professorRequestsRelations = relations(professorRequests, ({ one }) => ({
  user: one(users, {
    fields: [professorRequests.userId],
    references: [users.id],
  }),
  question: one(questions, {
    fields: [professorRequests.questionId],
    references: [questions.id],
  }),
}));

// Classes table for professor-created classes
export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  professorId: integer("professor_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  code: text("code").notNull().unique(), // Unique class code for enrollment
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const classesRelations = relations(classes, ({ one, many }) => ({
  professor: one(users, {
    fields: [classes.professorId],
    references: [users.id],
  }),
  enrollments: many(enrollments),
}));

// Enrollments table for student enrollment in classes
export const enrollments = pgTable("enrollments", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => users.id).notNull(),
  classId: integer("class_id").references(() => classes.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => {
  return {
    studentClassUnique: uniqueIndex("student_class_unique").on(table.studentId, table.classId),
  };
});

export const enrollmentsRelations = relations(enrollments, ({ one }) => ({
  student: one(users, {
    fields: [enrollments.studentId],
    references: [users.id],
  }),
  class: one(classes, {
    fields: [enrollments.classId],
    references: [classes.id],
  }),
}));

// Topic requests from students to professors
export const topicRequests = pgTable("topic_requests", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => users.id).notNull(),
  professorId: integer("professor_id").references(() => users.id).notNull(),
  classId: integer("class_id").references(() => classes.id).notNull(), // Add class association
  topic: text("topic").notNull(),
  description: text("description").notNull(),
  resolved: boolean("resolved").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const topicRequestsRelations = relations(topicRequests, ({ one }) => ({
  student: one(users, {
    fields: [topicRequests.studentId],
    references: [users.id],
  }),
  professor: one(users, {
    fields: [topicRequests.professorId],
    references: [users.id],
  }),
  class: one(classes, {
    fields: [topicRequests.classId],
    references: [classes.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users)
  .omit({ id: true, createdAt: true });

// Create a separate schema for user registration with confirmPassword
export const registrationSchema = z.object({
  username: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6),
  confirmPassword: z.string().min(6),
  firstName: z.string().nullable().optional(),
  lastName: z.string().nullable().optional(),
  isProf: z.boolean().optional()
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
});

export const insertSessionSchema = createInsertSchema(sessions).omit({ id: true, createdAt: true });
export const insertQuestionHistorySchema = createInsertSchema(questionHistory).omit({ id: true, createdAt: true });
export const insertQuestionSchema = createInsertSchema(questions).omit({ id: true, createdAt: true, views: true });
export const insertAnswerSchema = createInsertSchema(answers).omit({ id: true, createdAt: true });
export const insertHintSchema = createInsertSchema(hints).omit({ id: true, createdAt: true });
export const insertResourceSchema = createInsertSchema(resources).omit({ id: true, createdAt: true });
export const insertProfessorRequestSchema = createInsertSchema(professorRequests).omit({ id: true, createdAt: true, resolved: true });
export const insertClassSchema = createInsertSchema(classes).omit({ id: true, createdAt: true, code: true });
export const insertEnrollmentSchema = createInsertSchema(enrollments).omit({ id: true, createdAt: true });
export const insertTopicRequestSchema = createInsertSchema(topicRequests).omit({ id: true, createdAt: true, resolved: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Registration = z.infer<typeof registrationSchema>;

export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;

export type QuestionHistoryEntry = typeof questionHistory.$inferSelect;
export type InsertQuestionHistoryEntry = z.infer<typeof insertQuestionHistorySchema>;

export type Question = typeof questions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;

export type Answer = typeof answers.$inferSelect;
export type InsertAnswer = z.infer<typeof insertAnswerSchema>;

export type Hint = typeof hints.$inferSelect;
export type InsertHint = z.infer<typeof insertHintSchema>;

export type Resource = typeof resources.$inferSelect;
export type InsertResource = z.infer<typeof insertResourceSchema>;

export type ProfessorRequest = typeof professorRequests.$inferSelect;
export type InsertProfessorRequest = z.infer<typeof insertProfessorRequestSchema>;

export type Class = typeof classes.$inferSelect;
export type InsertClass = z.infer<typeof insertClassSchema>;

export type Enrollment = typeof enrollments.$inferSelect;
export type InsertEnrollment = z.infer<typeof insertEnrollmentSchema>;

export type TopicRequest = typeof topicRequests.$inferSelect;
export type InsertTopicRequest = z.infer<typeof insertTopicRequestSchema>;

// Chemistry topics
export const CHEMISTRY_TOPICS = [
  "Any topic",
  "Atomic Structure",
  "Chemical Bonding",
  "Periodic Table",
  "Stoichiometry",
  "Thermochemistry",
  "Solutions and Concentrations",
  "Acids and Bases",
  "Redox Reactions",
  "Molecular Structure",
  "Chemical Equilibrium",
  "Kinetics",
  "Thermodynamics",
  "Electrochemistry",
  "Organic Chemistry",
  "Nuclear Chemistry",
];
