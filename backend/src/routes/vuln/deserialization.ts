/**
 * Insecure Deserialization challenge.
 * VULNERABLE: Crafted payload triggers object creation that reveals flag. Difficulty: payload complexity per level.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { deserializationPasses } from "./difficulty-checks.js";

const slug = "deserialization";
const router = Router();

router.post("/parse", (req: Request, res: Response) => {
  const difficulty = (req.body?.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const payload = (req.body?.payload as string) ?? "";
  const passes =
    typeof payload === "string" && deserializationPasses(payload, difficulty);
  res.json({
    result: passes ? { type: "SecretHolder", value: flag } : { type: "Normal", value: "ok" },
  });
});

export const deserialization = router;
