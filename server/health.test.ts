import { describe, expect, it, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `user-${userId}`,
    email: `user${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Health Profile API", () => {
  it("should get user profile", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const profile = await caller.health.profile.get();
    // Profile can be undefined if not created yet
    expect(profile === undefined || profile !== null).toBe(true);
  });

  it("should update user profile", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const updated = await caller.health.profile.update({
      heightCm: 175,
      weightKg: 75,
      bloodType: "O+",
      allergies: "Penicilina",
    });

    // After update, profile should exist
    if (updated) {
      expect(updated.bloodType).toBe("O+");
    }
  });
});

describe("Health Metrics API", () => {
  it("should get weekly metrics", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const metrics = await caller.health.metrics.getWeekly();
    expect(Array.isArray(metrics)).toBe(true);
  });

  it("should get monthly metrics", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const metrics = await caller.health.metrics.getMonthly();
    expect(Array.isArray(metrics)).toBe(true);
  });

  it("should get health summary", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const summary = await caller.health.metrics.getSummary();
    if (summary) {
      expect(summary).toHaveProperty("avgHeartRate");
      expect(summary).toHaveProperty("totalSteps");
      expect(summary).toHaveProperty("avgSleep");
    }
  });
});

describe("Medical Records API", () => {
  it("should list medical records", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const records = await caller.health.records.list();
    expect(Array.isArray(records)).toBe(true);
  });

  it("should create medical record", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const record = await caller.health.records.create({
      recordType: "Exame",
      recordDate: new Date(),
      description: "Exame de sangue",
      attachmentUrl: "https://example.com/exame.pdf",
    });

    expect(record).toBeDefined();
    expect(record?.recordType).toBe("Exame");
    expect(record?.description).toBe("Exame de sangue");
  });
});

describe("Health Goals API", () => {
  it("should list health goals", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const goals = await caller.health.goals.list();
    expect(Array.isArray(goals)).toBe(true);
  });

  it("should create health goal", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const goal = await caller.health.goals.create({
      goalType: "Passos",
      targetValue: 10000,
      unit: "passos",
    });

    expect(goal).toBeDefined();
    expect(goal?.goalType).toBe("Passos");
    expect(goal?.targetValue).toBe("10000");
  });
});

describe("Recommendations API", () => {
  it("should list recommendations", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const recommendations = await caller.health.recommendations.list();
    expect(Array.isArray(recommendations)).toBe(true);
  });

  it("should generate recommendations", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const recommendations = await caller.health.recommendations.generate();
    expect(Array.isArray(recommendations)).toBe(true);
  });
});

describe("Notifications API", () => {
  it("should list notifications", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const notifications = await caller.health.notifications.list();
    expect(Array.isArray(notifications)).toBe(true);
  });

  it("should mark notification as read", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.health.notifications.markAsRead({
      notificationId: 1,
    });

    expect(result).toEqual({ success: true });
  });
});

describe("Authentication API", () => {
  it("should get current user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const user = await caller.auth.me();
    expect(user).toBeDefined();
    expect(user?.id).toBe(1);
    expect(user?.email).toBe("user1@example.com");
  });
});
