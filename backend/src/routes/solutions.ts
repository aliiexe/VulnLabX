/**
 * Solution unlock — structured solutions for challenges.
 * Unlock by: completing challenge, spending points, or cooldown after first attempt.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId } from "../middleware/auth.js";
import { getOrCreateUser, prisma } from "../lib/db.js";

export const solutionsRouter = Router();

solutionsRouter.post("/unlock", async (req: Request, res: Response) => {
  try {
    const clerkUserId = getClerkUserId(req);
    const { challengeVariantId } = req.body as { challengeVariantId?: string };
    if (!challengeVariantId) {
      res.status(400).json({ error: "Missing challengeVariantId" });
      return;
    }

    const variant = await prisma.challengeVariant.findUnique({
      where: { id: challengeVariantId },
      include: { challenge: true, solution: true },
    });
    if (!variant || !variant.solution) {
      res.status(404).json({ error: "Solution not found" });
      return;
    }

    const user = await getOrCreateUser(clerkUserId);
    const solution = variant.solution;

    // Already unlocked?
    const existing = await prisma.solutionUnlock.findUnique({
      where: {
        userId_challengeVariantId: { userId: user.id, challengeVariantId: variant.id },
      },
    });
    if (existing) {
      return res.json({
        unlocked: true,
        content: solution.content,
        unlockedAt: existing.unlockedAt,
      });
    }

    // Admin: always allow unlock (for testing)
    if (user.isAdmin) {
      await prisma.solutionUnlock.create({
        data: { userId: user.id, challengeVariantId: variant.id },
      });
      return res.json({
        unlocked: true,
        content: solution.content,
        reason: "admin",
      });
    }

    // Completed this challenge?
    const progress = await prisma.userProgress.findUnique({
      where: {
        userId_challengeVariantId: { userId: user.id, challengeVariantId: variant.id },
      },
    });
    if (progress) {
      await prisma.solutionUnlock.create({
        data: { userId: user.id, challengeVariantId: variant.id },
      });
      return res.json({
        unlocked: true,
        content: solution.content,
        reason: "completed",
      });
    }

    // Total points available?
    const totalPoints = await prisma.userProgress.aggregate({
      where: { userId: user.id },
      _sum: { points: true },
    });
    const points = totalPoints._sum.points ?? 0;
    if (points >= solution.unlockCost) {
      await prisma.solutionUnlock.create({
        data: { userId: user.id, challengeVariantId: variant.id },
      });
      // Optionally deduct points (simplified: we don't deduct here; could add a "points_spent" table)
      return res.json({
        unlocked: true,
        content: solution.content,
        reason: "points",
      });
    }

    // First attempt time for cooldown?
    const firstAttempt = await prisma.attempt.findFirst({
      where: { userId: user.id, challengeVariantId: variant.id },
      orderBy: { timestamp: "asc" },
    });
    if (firstAttempt) {
      const elapsed = (Date.now() - firstAttempt.timestamp.getTime()) / 60000;
      if (elapsed >= solution.cooldownMinutes) {
        await prisma.solutionUnlock.create({
          data: { userId: user.id, challengeVariantId: variant.id },
        });
        return res.json({
          unlocked: true,
          content: solution.content,
          reason: "cooldown",
        });
      }
      return res.status(403).json({
        error: "Solution locked",
        message: `Wait ${Math.ceil(solution.cooldownMinutes - elapsed)} more minutes after your first attempt, or complete the challenge, or spend ${solution.unlockCost} points to unlock.`,
        cooldownMinutes: solution.cooldownMinutes,
        unlockCost: solution.unlockCost,
      });
    }

    res.status(403).json({
      error: "Solution locked",
      message: `Complete the challenge, spend ${solution.unlockCost} points, or make an attempt and wait ${solution.cooldownMinutes} minutes to unlock.`,
      unlockCost: solution.unlockCost,
      cooldownMinutes: solution.cooldownMinutes,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});
