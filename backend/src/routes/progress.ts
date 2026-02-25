/**
 * User progress, badges, attempts.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId } from "../middleware/auth.js";
import { getOrCreateUser, prisma } from "../lib/db.js";

export const progressRouter = Router();

progressRouter.get("/", async (req: Request, res: Response) => {
  try {
    const clerkUserId = getClerkUserId(req);
    const user = await getOrCreateUser(clerkUserId);

    const [progressList, attemptsCount, challengesTotal] = await Promise.all([
      prisma.userProgress.findMany({
        where: { userId: user.id },
        include: {
          challengeVariant: {
            include: { challenge: { select: { slug: true, title: true, vulnerabilityType: true } } },
          },
        },
        orderBy: { completedAt: "desc" },
      }),
      prisma.attempt.count({ where: { userId: user.id } }),
      prisma.challengeVariant.count(),
    ]);

    const totalPoints = progressList.reduce((s, p) => s + p.points, 0);
    const completed = progressList.length;

    res.json({
      user: {
        id: user.id,
        clerkUserId: user.clerkUserId,
        displayName: user.displayName,
        email: user.email,
        joinedAt: user.joinedAt,
      },
      stats: {
        totalChallenges: challengesTotal,
        completed,
        totalPoints,
        attemptsCount,
      },
      progress: progressList.map((p) => ({
        challengeSlug: p.challengeVariant.challenge.slug,
        challengeTitle: p.challengeVariant.challenge.title,
        vulnerabilityType: p.challengeVariant.challenge.vulnerabilityType,
        difficulty: p.challengeVariant.difficulty,
        points: p.points,
        completedAt: p.completedAt,
        hintsUsed: p.hintsUsedCount,
      })),
      badges: progressList.length >= 5 ? ["First 5"] : [],
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to get progress" });
  }
});
