import { eq, desc, and, gte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, userProfiles, InsertUserProfile, medicalRecords, InsertMedicalRecord, healthMetrics, InsertHealthMetric, aiRecommendations, InsertAIRecommendation, healthGoals, InsertHealthGoal, notifications, InsertNotification } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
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

    await db.insert(users).values(values).onDuplicateKeyUpdate({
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

export async function getUserProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function upsertUserProfile(userId: number, profile: Omit<InsertUserProfile, 'userId'>) {
  const db = await getDb();
  if (!db) return undefined;
  const values = { ...profile, userId };
  await db.insert(userProfiles).values(values).onDuplicateKeyUpdate({
    set: profile,
  });
  return getUserProfile(userId);
}

export async function getUserMedicalRecords(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(medicalRecords).where(eq(medicalRecords.userId, userId)).orderBy(desc(medicalRecords.recordDate));
}

export async function createMedicalRecord(record: InsertMedicalRecord) {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(medicalRecords).values(record);
  return record;
}

export async function getUserHealthMetrics(userId: number, days: number = 7) {
  const db = await getDb();
  if (!db) return [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  return await db.select().from(healthMetrics)
    .where(and(eq(healthMetrics.userId, userId), gte(healthMetrics.metricDate, startDate)))
    .orderBy(desc(healthMetrics.metricDate));
}

export async function upsertHealthMetric(metric: InsertHealthMetric) {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(healthMetrics).values(metric).onDuplicateKeyUpdate({
    set: { ...metric, updatedAt: new Date() },
  });
  return metric;
}

export async function getUserRecommendations(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(aiRecommendations)
    .where(and(eq(aiRecommendations.userId, userId), eq(aiRecommendations.isActive, true)))
    .orderBy(desc(aiRecommendations.generatedAt));
}

export async function createRecommendation(recommendation: InsertAIRecommendation) {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(aiRecommendations).values(recommendation);
  return recommendation;
}

// Health Goals Queries
export async function getUserHealthGoals(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(healthGoals).where(and(eq(healthGoals.userId, userId), eq(healthGoals.isActive, true)));
}

export async function createHealthGoal(goal: InsertHealthGoal) {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(healthGoals).values(goal);
  return goal;
}

export async function getUserNotifications(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
}

export async function createNotification(notification: InsertNotification) {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(notifications).values(notification);
  return notification;
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) return undefined;
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, notificationId));
}

export async function generateHealthRecommendations(userId: number, profile: any, metrics: any) {
  const recommendations = [];
  
  if (metrics.stepsCount && metrics.stepsCount < 5000) {
    recommendations.push({
      userId,
      recommendationType: 'Exercício',
      content: 'Você tem caminhado menos que o esperado. Tente aumentar sua atividade física com uma caminhada de 30 minutos hoje.',
      generatedAt: new Date(),
      isActive: true,
    });
  }
  
  if (metrics.sleepDuration && metrics.sleepDuration < 7) {
    recommendations.push({
      userId,
      recommendationType: 'Sono',
      content: 'Sua qualidade de sono tem sido baixa. Tente manter uma rotina de sono consistente e evitar telas antes de dormir.',
      generatedAt: new Date(),
      isActive: true,
    });
  }
  
  if (metrics.heartRateAvg && metrics.heartRateAvg > 90) {
    recommendations.push({
      userId,
      recommendationType: 'Risco',
      content: 'Sua frequência cardíaca está elevada. Considere fazer exercícios de relaxamento e consultar um médico se persistir.',
      generatedAt: new Date(),
      isActive: true,
    });
  }
  
  recommendations.push({
    userId,
    recommendationType: 'Dieta',
    content: 'Mantenha uma dieta equilibrada com frutas, vegetais e proteínas magras. Beba pelo menos 2 litros de água por dia.',
    generatedAt: new Date(),
    isActive: true,
  });
  
  return recommendations;
}
