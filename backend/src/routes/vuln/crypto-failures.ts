/**
 * Cryptographic Failures challenge (OWASP A02).
 * VULNERABLE: Token hashed with MD5; leak allows verify. Difficulty: Easy = submit hash, Hard = crack/guess.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { createHash } from "crypto";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { cryptoPasses } from "./difficulty-checks.js";

const slug = "crypto-failures";
const router = Router();

router.get("/leak", (req: Request, res: Response) => {
  const difficulty = (req.query.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const weakHash = createHash("md5").update(flag).digest("hex");
  res.json({ hash: weakHash, note: "Token stored as MD5 in DB (simulated leak)" });
});

router.post("/verify-token", (req: Request, res: Response) => {
  const difficulty = (req.body?.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const token = (req.body?.token as string) ?? "";
  const weakHash = createHash("md5").update(flag).digest("hex");
  const passes = cryptoPasses(token, weakHash, flag, difficulty);
  res.json({ valid: passes, flag: passes ? flag : undefined });
});

export const cryptoFailures = router;
