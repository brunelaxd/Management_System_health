import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getUserProfile, upsertUserProfile, getUserHealthMetrics, getUserMedicalRecords, createMedicalRecord, getUserRecommendations, generateHealthRecommendations, createRecommendation, getUserHealthGoals, createHealthGoal, getUserNotifications, markNotificationAsRead } from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  health: router({
    profile: router({
      get: protectedProcedure.query(async ({ ctx }) => {
        return await getUserProfile(ctx.user.id);
      }),
      update: protectedProcedure.input(z.object({
        heightCm: z.number().optional(),
        weightKg: z.number().optional(),
        bloodType: z.string().optional(),
        allergies: z.string().optional(),
        medicalConditions: z.string().optional(),
        lifestyleGoals: z.string().optional(),
      })).mutation(async ({ ctx, input }) => {
        return await upsertUserProfile(ctx.user.id, {
          heightCm: input.heightCm?.toString(),
          weightKg: input.weightKg?.toString(),
          bloodType: input.bloodType,
          allergies: input.allergies,
          medicalConditions: input.medicalConditions,
          lifestyleGoals: input.lifestyleGoals,
        });
      }),
    }),

    metrics: router({
      getWeekly: protectedProcedure.query(async ({ ctx }) => {
        return await getUserHealthMetrics(ctx.user.id, 7);
      }),
      getMonthly: protectedProcedure.query(async ({ ctx }) => {
        return await getUserHealthMetrics(ctx.user.id, 30);
      }),
      getSummary: protectedProcedure.query(async ({ ctx }) => {
        const metrics = await getUserHealthMetrics(ctx.user.id, 7);
        if (metrics.length === 0) return null;
        
        const avgHeartRate = metrics.reduce((sum, m) => sum + (Number(m.heartRateAvg) || 0), 0) / metrics.length;
        const totalSteps = metrics.reduce((sum, m) => sum + (m.stepsCount || 0), 0);
        const avgSleep = metrics.reduce((sum, m) => sum + (Number(m.sleepDuration) || 0), 0) / metrics.length;
        
        return {
          avgHeartRate: Math.round(avgHeartRate),
          totalSteps,
          avgSleep: Math.round(avgSleep * 10) / 10,
          lastUpdated: metrics[0]?.metricDate,
        };
      }),
    }),

    records: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        return await getUserMedicalRecords(ctx.user.id);
      }),
      create: protectedProcedure.input(z.object({
        recordType: z.string(),
        recordDate: z.date(),
        description: z.string(),
        attachmentUrl: z.string().optional(),
      })).mutation(async ({ ctx, input }) => {
        return await createMedicalRecord({
          ...input,
          userId: ctx.user.id,
        });
      }),
    }),

    recommendations: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        return await getUserRecommendations(ctx.user.id);
      }),
      generate: protectedProcedure.mutation(async ({ ctx }) => {
        const profile = await getUserProfile(ctx.user.id);
        const metrics = await getUserHealthMetrics(ctx.user.id, 7);
        const latestMetric = metrics[0];
        
        if (!latestMetric) return [];
        
        const recommendations = await generateHealthRecommendations(ctx.user.id, profile, latestMetric);
        
        for (const rec of recommendations) {
          await createRecommendation(rec);
        }
        
        return recommendations;
      }),
    }),

    goals: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        return await getUserHealthGoals(ctx.user.id);
      }),
      create: protectedProcedure.input(z.object({
        goalType: z.string(),
        targetValue: z.number(),
        unit: z.string(),
      })).mutation(async ({ ctx, input }) => {
        return await createHealthGoal({
          goalType: input.goalType,
          targetValue: input.targetValue.toString(),
          unit: input.unit,
          userId: ctx.user.id,
          isActive: true,
        });
      }),
    }),

    notifications: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        return await getUserNotifications(ctx.user.id);
      }),
      markAsRead: protectedProcedure.input(z.object({
        notificationId: z.number(),
      })).mutation(async ({ input }) => {
        await markNotificationAsRead(input.notificationId);
        return { success: true };
      }),
    }),
  }),
});

export type AppRouter = typeof appRouter;
