import { integer, pgEnum, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["user", "admin"]);

export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: roleEnum("role").default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const statusEnum = pgEnum("status", ["ACTIVE", "REVEALED", "ARCHIVED"]);
export const choiceEnum = pgEnum("choice", ["SIM", "NAO"]);

export const dilemmas = pgTable("dilemmas", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  text: text("text").notNull(),
  status: statusEnum("status").default("ACTIVE").notNull(),
  votesSim: integer("votes_sim").default(0).notNull(),
  votesNao: integer("votes_nao").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  revealedAt: timestamp("revealedAt"),
  divergence: integer("divergence"),
});

export type Dilemma = typeof dilemmas.$inferSelect;
export type InsertDilemma = typeof dilemmas.$inferInsert;

export const votes = pgTable("votes", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  dilemmaId: integer("dilemma_id").notNull(),
  choice: choiceEnum("choice").notNull(),
  votedAt: timestamp("votedAt").defaultNow().notNull(),
});

export type Vote = typeof votes.$inferSelect;
export type InsertVote = typeof votes.$inferInsert;

export const metrics = pgTable("metrics", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  dilemmaId: integer("dilemma_id").notNull(),
  totalVotes: integer("total_votes").notNull(),
  activeTimeMs: integer("active_time_ms").notNull(),
  divergence: integer("divergence").notNull(),
  returnRate: integer("return_rate"),
  abandonmentRate: integer("abandonment_rate"),
  tensionScore: integer("tension_score"),
  recordedAt: timestamp("recordedAt").defaultNow().notNull(),
});

export type Metric = typeof metrics.$inferSelect;
export type InsertMetric = typeof metrics.$inferInsert;
