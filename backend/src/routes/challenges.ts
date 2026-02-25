/**
 * Challenge listing and metadata. No flags or sensitive data returned.
 */

import { Router } from "express";
import { prisma } from "../lib/db.js";

export const challengesRouter = Router();

// GET /api/v1/challenges — list all challenges with variants
challengesRouter.get("/", async (_req, res) => {
  try {
    const challenges = await prisma.challenge.findMany({
      include: {
        variants: {
          select: { id: true, difficulty: true, points: true, maxHints: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });
    res.json({
      challenges: challenges.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        description: c.description,
        vulnerabilityType: c.vulnerabilityType,
        availableDifficulties: c.variants.map((v) => ({
          id: v.id,
          difficulty: v.difficulty,
          points: v.points,
          maxHints: v.maxHints,
        })),
      })),
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to list challenges" });
  }
});

// GET /api/v1/challenges/:id?difficulty= — metadata for one challenge/variant (no flag token)
challengesRouter.get("/:id", async (req, res) => {
  const { id } = req.params;
  const difficulty = (req.query.difficulty as string) || null;
  try {
    const challenge = await prisma.challenge.findFirst({
      where: { id },
      include: { variants: true },
    });
    if (!challenge) {
      res.status(404).json({ error: "Challenge not found" });
      return;
    }
    // Normalize difficulty (e.g. "Medium/user/002A" -> "Medium") so variant lookup always finds the right one
    const diffNorm = (difficulty ?? "").trim();
    const diffForVariant = diffNorm.includes("/") ? diffNorm.split("/")[0].trim() : diffNorm;
    const variant =
      (diffForVariant
        ? challenge.variants.find((v) => v.difficulty.toLowerCase() === diffForVariant.toLowerCase())
        : null) ?? challenge.variants[0];
    if (!variant) {
      res.status(404).json({ error: "Variant not found" });
      return;
    }
    res.json({
      id: challenge.id,
      slug: challenge.slug,
      title: challenge.title,
      description: challenge.description,
      vulnerabilityType: challenge.vulnerabilityType,
      instructions: challenge.instructions,
      variant: {
        id: variant.id,
        difficulty: variant.difficulty,
        points: variant.points,
        maxHints: variant.maxHints,
        hintTexts: variant.hintTexts,
      },
      // Flag format example only — no actual token
      flagFormat: `FLAG{${challenge.slug}-${variant.difficulty}-<token>}`,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to get challenge" });
  }
});
