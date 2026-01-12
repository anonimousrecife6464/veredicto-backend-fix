import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { InsertUser, users, dilemmas, votes, metrics } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      const client = postgres(process.env.DATABASE_URL);
      _db = drizzle(client);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onConflictDoUpdate({
      target: users.openId,
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getActiveDilemma() {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(dilemmas)
    .where(eq(dilemmas.status, "ACTIVE"))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createDilemma(text: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(dilemmas).values({
    text,
    status: "ACTIVE",
    votesSim: 0,
    votesNao: 0,
  });

  return result;
}

export async function registerVote(dilemmaId: number, choice: "SIM" | "NAO") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(votes).values({
    dilemmaId,
    choice,
  });

  // Update vote counts
  if (choice === "SIM") {
    await db
      .update(dilemmas)
      .set({ votesSim: sql`votes_sim + 1` })
      .where(eq(dilemmas.id, dilemmaId));
  } else {
    await db
      .update(dilemmas)
      .set({ votesNao: sql`votes_nao + 1` })
      .where(eq(dilemmas.id, dilemmaId));
  }
}

export async function calculateDivergence(
  votesSim: number,
  votesNao: number
): Promise<number> {
  const total = votesSim + votesNao;
  if (total === 0) return 0;

  const diff = Math.abs(votesSim - votesNao);
  return Math.round((diff / total) * 10000) / 100; // percentage with 2 decimals
}

export async function revealDilemma(dilemmaId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const dilemma = await db
    .select()
    .from(dilemmas)
    .where(eq(dilemmas.id, dilemmaId))
    .limit(1);

  if (!dilemma[0]) throw new Error("Dilemma not found");

  const d = dilemma[0];
  const divergence = await calculateDivergence(d.votesSim, d.votesNao);
  const activeTimeMs =
    new Date().getTime() - new Date(d.createdAt).getTime();

  await db
    .update(dilemmas)
    .set({
      status: "REVEALED",
      revealedAt: new Date(),
      divergence: Math.round(divergence * 100),
    })
    .where(eq(dilemmas.id, dilemmaId));

  // Record metrics
  const totalVotes = d.votesSim + d.votesNao;
  await db.insert(metrics).values({
    dilemmaId,
    totalVotes,
    activeTimeMs,
    divergence: Math.round(divergence * 100),
    tensionScore: calculateTensionScore(totalVotes, divergence),
  });
}

function calculateTensionScore(totalVotes: number, divergence: number): number {
  // Higher score = more tension
  // Tension is highest when divergence is between 45-55% (close to 50%)
  const divergenceFromCenter = Math.abs(divergence - 50);
  const divergenceFactor = Math.max(0, 50 - divergenceFromCenter);

  // Also consider vote volume
  const volumeFactor = Math.min(100, totalVotes / 10);

  return Math.round((divergenceFactor + volumeFactor) / 2);
}

export async function archiveDilemma(dilemmaId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(dilemmas)
    .set({ status: "ARCHIVED" })
    .where(eq(dilemmas.id, dilemmaId));
}

export async function getLastMetrics() {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(metrics)
    .orderBy(sql`recordedAt DESC`)
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}
