/**
 * Flag submission endpoint. Verifies JWT, then HMAC-based flag check.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId } from "../middleware/auth.js";
import { verifyFlag } from "../lib/flag.js";
import { getOrCreateUser, prisma } from "../lib/db.js";

export const flagsRouter = Router();

flagsRouter.post("/submit", async (req: Request, res: Response) => {
  try {
    const clerkUserId = getClerkUserId(req);
    const { challengeId, difficulty, flag } = req.body as {
      challengeId?: string;
      difficulty?: string;
      flag?: string;
    };
    if (!challengeId || !difficulty || typeof flag !== "string") {
      res.status(400).json({ success: false, message: "Missing challengeId, difficulty, or flag" });
      return;
    }

    const challenge = await prisma.challenge.findFirst({
      where: { id: challengeId },
      include: { variants: true },
    });
    if (!challenge) {
      res.status(404).json({ success: false, message: "Challenge not found" });
      return;
    }
    const diffNorm = (difficulty ?? "").trim();
    // Variant is stored by base difficulty (e.g. "Medium"); URL may include path (e.g. "Medium/user/002A")
    const diffForVariant = diffNorm.includes("/") ? diffNorm.split("/")[0].trim() : diffNorm;
    const variant = challenge.variants.find(
      (v) => v.difficulty.toLowerCase() === diffForVariant.toLowerCase()
    );
    if (!variant) {
      res.status(404).json({ success: false, message: "Variant not found" });
      return;
    }

    const user = await getOrCreateUser(clerkUserId);
    const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0] ?? req.socket.remoteAddress ?? undefined;

    // Verify using the exact difficulty from the request (flag may have been built with e.g. "Medium/user/002A")
    const valid = verifyFlag(flag, challenge.slug, diffNorm, clerkUserId);

    // Log attempt (never store canonical flag; store submitted value for audit only)
    await prisma.attempt.create({
      data: {
        userId: user.id,
        challengeVariantId: variant.id,
        flagSubmitted: flag.slice(0, 200),
        success: valid,
        ip,
      },
    });

    if (!valid) {
      res.json({ success: false, message: "Incorrect flag", pointsEarned: 0 });
      return;
    }

    const hintsUsed = await prisma.hintUsed.count({
      where: { userId: user.id, challengeVariantId: variant.id },
    });
    const pointsDeduction = 0; // optional: reduce points per hint
    const pointsEarned = Math.max(0, variant.points - pointsDeduction);

    await prisma.userProgress.upsert({
      where: {
        userId_challengeVariantId: { userId: user.id, challengeVariantId: variant.id },
      },
      create: {
        userId: user.id,
        challengeVariantId: variant.id,
        points: pointsEarned,
        hintsUsedCount: hintsUsed,
      },
      update: {
        points: pointsEarned,
        hintsUsedCount: hintsUsed,
      },
    });

    res.json({
      success: true,
      message: "Correct!",
      pointsEarned,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Server error", pointsEarned: 0 });
  }
});
