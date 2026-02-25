/**
 * Security Misconfiguration challenge (OWASP A05).
 * VULNERABLE: Debug/backups expose secrets. Difficulty: path to backup file tightens per level.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { securityMisconfigPasses } from "./difficulty-checks.js";

const slug = "security-misconfig";
const router = Router();

router.get("/debug", (_req: Request, res: Response) => {
  res.json({
    debug: true,
    env: {
      NODE_ENV: process.env.NODE_ENV,
      FLAG_HINT: "Check /backups/ for full token",
    },
  });
});

router.get("/backups/:file", (req: Request, res: Response) => {
  const difficulty = (req.query.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const passes = securityMisconfigPasses(req.params.file, difficulty);
  res.json({ file: req.params.file, content: passes ? flag : "File not found or access denied." });
});

export const securityMisconfig = router;
