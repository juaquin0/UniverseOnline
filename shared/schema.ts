import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  isProf: boolean("is_prof").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  text: text("text").notNull(),
  topic: text("topic"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  views: integer("views").default(0).notNull(),
});

export const answers = pgTable("answers", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id").references(() => questions.id).notNull(),
  text: text("text").notNull(),
  helpful: boolean("helpful"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const hints = pgTable("hints", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id").references(() => questions.id).notNull(),
  textbookTitle: text("textbook_title").notNull(),
  textbookChapter: text("textbook_chapter").notNull(),
  textbookSection: text("textbook_section").notNull(),
  link: text("link"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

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

export const professorRequests = pgTable("professor_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  questionId: integer("question_id").references(() => questions.id).notNull(),
  description: text("description").notNull(),
  anonymous: boolean("anonymous").default(false).notNull(),
  resolved: boolean("resolved").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertQuestionSchema = createInsertSchema(questions).omit({ id: true, createdAt: true, views: true });
export const insertAnswerSchema = createInsertSchema(answers).omit({ id: true, createdAt: true });
export const insertHintSchema = createInsertSchema(hints).omit({ id: true, createdAt: true });
export const insertResourceSchema = createInsertSchema(resources).omit({ id: true, createdAt: true });
export const insertProfessorRequestSchema = createInsertSchema(professorRequests).omit({ id: true, createdAt: true, resolved: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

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
