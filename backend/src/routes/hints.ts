/**
 * Hint request endpoint. Charges/limits per difficulty.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId } from "../middleware/auth.js";
import { getOrCreateUser, prisma } from "../lib/db.js";

export const hintsRouter = Router();

/** Normalize hintTexts from DB (array, JSON string, or PostgreSQL array) to string[]. */
function normalizeHintTexts(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((x) => (x != null && typeof x === "string" ? x.trim() : String(x ?? "").trim())).filter(Boolean);
  }
  if (typeof raw === "string") {
    const s = raw.trim();
    if (!s) return [];
    try {
      const parsed = JSON.parse(s) as unknown;
      if (Array.isArray(parsed)) return parsed.map((x) => String(x).trim()).filter(Boolean);
    } catch {
      // PostgreSQL array format: {"item1","item2"} or {item1,item2}
      if (s.startsWith("{") && s.endsWith("}")) {
        const inner = s.slice(1, -1);
        return inner.split(",").map((x) => x.replace(/^"|"$/g, "").trim()).filter(Boolean);
      }
    }
  }
  return [];
}

async function unlockHint(req: Request, res: Response) {
  try {
    const clerkUserId = getClerkUserId(req);
    const body = req.body as { challengeVariantId?: string };
    const challengeVariantId = body?.challengeVariantId ?? null;
    if (!challengeVariantId || typeof challengeVariantId !== "string") {
      res.status(400).json({ error: "Missing challengeVariantId", hint: null });
      return;
    }

    const variant = await prisma.challengeVariant.findUnique({
      where: { id: challengeVariantId.trim() },
      include: { challenge: true },
    });
    if (!variant) {
      res.status(404).json({ error: "Variant not found", hint: null });
      return;
    }

    const user = await getOrCreateUser(clerkUserId);
    const used = await prisma.hintUsed.count({
      where: { userId: user.id, challengeVariantId: variant.id },
    });
    const maxHints = Math.max(1, Number(variant.maxHints) || 3);
    if (used >= maxHints) {
      res.status(400).json({ error: "No hints remaining", hint: null, maxHints });
      return;
    }

    const hintIndex = used;
    const hintTexts = normalizeHintTexts(variant.hintTexts);
    const hintText =
      (hintTexts[hintIndex]?.trim() && hintTexts[hintIndex].trim()) ||
      `Hint ${hintIndex + 1}: See the challenge description and instructions above for this difficulty.`;

    await prisma.hintUsed.create({
      data: {
        userId: user.id,
        challengeVariantId: variant.id,
        hintIndex,
      },
    });

    res.status(200).json({
      hintIndex: hintIndex + 1,
      maxHints,
      hint: hintText,
    });
  } catch (e) {
    console.error("[hints/unlock]", e);
    const message = e instanceof Error ? e.message : "Server error";
    res.status(500).json({ error: message, hint: null });
  }
}

/** GET /hints/used?challengeVariantId= — return hints already revealed for this user/variant so UI can show them consistently. */
hintsRouter.get("/used", async (req: Request, res: Response) => {
  try {
    const clerkUserId = getClerkUserId(req);
    const challengeVariantId = (req.query.challengeVariantId as string)?.trim();
    if (!challengeVariantId) {
      res.status(400).json({ error: "Missing challengeVariantId", hints: [] });
      return;
    }
    const variant = await prisma.challengeVariant.findUnique({
      where: { id: challengeVariantId },
    });
    if (!variant) {
      res.status(404).json({ error: "Variant not found", hints: [] });
      return;
    }
    const user = await getOrCreateUser(clerkUserId);
    const usedRecords = await prisma.hintUsed.findMany({
      where: { userId: user.id, challengeVariantId: variant.id },
      orderBy: { hintIndex: "asc" },
    });
    const hintTexts = normalizeHintTexts(variant.hintTexts);
    const maxHints = Math.max(1, Number(variant.maxHints) || 3);
    const hints = usedRecords.map((r) => {
      const t = hintTexts[r.hintIndex]?.trim();
      return t || `Hint ${r.hintIndex + 1}: See lab instructions for this difficulty.`;
    });
    res.json({ hints, maxHints, usedCount: hints.length });
  } catch (e) {
    if (e && typeof (e as { code?: string }).code === "string" && (e as { code: string }).code === "P2021") {
      res.json({ hints: [], maxHints: 3, usedCount: 0 });
      return;
    }
    const message = e instanceof Error ? e.message : "Server error";
    res.status(500).json({ error: message, hints: [] });
  }
});

hintsRouter.post("/", unlockHint);
hintsRouter.post("/unlock", unlockHint);
