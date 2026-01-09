import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const dilemmas = mysqlTable("dilemmas", {
  id: int("id").autoincrement().primaryKey(),
  text: text("text").notNull(),
  status: mysqlEnum("status", ["ACTIVE", "REVEALED", "ARCHIVED"]).default("ACTIVE").notNull(),
  votesSim: int("votes_sim").default(0).notNull(),
  votesNao: int("votes_nao").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  revealedAt: timestamp("revealedAt"),
  divergence: int("divergence"), // stored as percentage * 100 (e.g., 50 = 50%)
});

export type Dilemma = typeof dilemmas.$inferSelect;
export type InsertDilemma = typeof dilemmas.$inferInsert;

export const votes = mysqlTable("votes", {
  id: int("id").autoincrement().primaryKey(),
  dilemmaId: int("dilemma_id").notNull(),
  choice: mysqlEnum("choice", ["SIM", "NAO"]).notNull(),
  votedAt: timestamp("votedAt").defaultNow().notNull(),
});

export type Vote = typeof votes.$inferSelect;
export type InsertVote = typeof votes.$inferInsert;

export const metrics = mysqlTable("metrics", {
  id: int("id").autoincrement().primaryKey(),
  dilemmaId: int("dilemma_id").notNull(),
  totalVotes: int("total_votes").notNull(),
  activeTimeMs: int("active_time_ms").notNull(),
  divergence: int("divergence").notNull(), // stored as percentage * 100
  returnRate: int("return_rate"), // percentage * 100
  abandonmentRate: int("abandonment_rate"), // percentage * 100
  tensionScore: int("tension_score"), // calculated metric for next dilemma generation
  recordedAt: timestamp("recordedAt").defaultNow().notNull(),
});

export type Metric = typeof metrics.$inferSelect;
export type InsertMetric = typeof metrics.$inferInsert;