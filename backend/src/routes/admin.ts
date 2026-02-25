/**
 * Admin endpoints: create/update challenges. Protected; add role check in production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId } from "../middleware/auth.js";
import { getOrCreateUser, prisma } from "../lib/db.js";

export const adminRouter = Router();

// Simple admin check: use env ALLOWED_ADMIN_IDS (comma-separated Clerk user IDs) or allow all in dev
function isAdmin(clerkUserId: string): boolean {
  const allowed = process.env.ALLOWED_ADMIN_IDS;
  if (allowed) return allowed.split(",").includes(clerkUserId);
  return process.env.NODE_ENV !== "production";
}

adminRouter.post("/challenge", async (req: Request, res: Response) => {
  try {
    const clerkUserId = getClerkUserId(req);
    if (!isAdmin(clerkUserId)) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    const user = await getOrCreateUser(clerkUserId);
    const body = req.body as {
      id?: string;
      slug: string;
      title: string;
      description: string;
      vulnerabilityType: string;
      instructions?: string;
      variants: Array<{
        difficulty: string;
        points: number;
        maxHints?: number;
        hintTexts: string[];
        metadata?: Record<string, unknown>;
      }>;
    };
    if (!body.slug || !body.title || !body.variants?.length) {
      res.status(400).json({ error: "Missing slug, title, or variants" });
      return;
    }

    if (body.id) {
      const updated = await prisma.challenge.update({
        where: { id: body.id },
        data: {
          slug: body.slug,
          title: body.title,
          description: body.description,
          vulnerabilityType: body.vulnerabilityType,
          instructions: body.instructions ?? null,
        },
      });
      for (const v of body.variants) {
        await prisma.challengeVariant.upsert({
          where: {
            challengeId_difficulty: { challengeId: updated.id, difficulty: v.difficulty },
          },
          create: {
            challengeId: updated.id,
            difficulty: v.difficulty,
            points: v.points,
            maxHints: v.maxHints ?? 3,
            hintTexts: v.hintTexts,
            metadata: v.metadata ?? undefined,
          },
          update: {
            points: v.points,
            maxHints: v.maxHints ?? 3,
            hintTexts: v.hintTexts,
            metadata: (v.metadata as object) ?? undefined,
          },
        });
      }
      await prisma.adminLog.create({
        data: { userId: user.id, action: "challenge_update", details: { challengeId: updated.id } },
      });
      res.json({ ok: true, challenge: updated });
      return;
    }

    const created = await prisma.challenge.create({
      data: {
        slug: body.slug,
        title: body.title,
        description: body.description,
        vulnerabilityType: body.vulnerabilityType,
        instructions: body.instructions ?? null,
        variants: {
          create: body.variants.map((v) => ({
            difficulty: v.difficulty,
            points: v.points,
            maxHints: v.maxHints ?? 3,
            hintTexts: v.hintTexts,
            metadata: v.metadata ?? undefined,
          })),
        },
      },
      include: { variants: true },
    });
    await prisma.adminLog.create({
      data: { userId: user.id, action: "challenge_create", details: { challengeId: created.id } },
    });
    res.json({ ok: true, challenge: created });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});
