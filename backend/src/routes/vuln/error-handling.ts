/**
 * Security Logging / Error Handling challenge (OWASP A09).
 * VULNERABLE: Error page leaks stacktrace / token. Difficulty: which query params trigger leak.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { errorHandlingPasses } from "./difficulty-checks.js";

const slug = "error-handling";
const router = Router();

router.get("/trigger-error", (req: Request, res: Response) => {
  const difficulty = (req.query.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const passes = errorHandlingPasses(req.query, difficulty);
  res.status(500).json({
    error: "Internal Server Error",
    stack: "Error: at /app/src/secret.js:42",
    path: "/app/config/token.txt",
    leakedToken: passes ? flag : undefined,
  });
});

export const errorHandling = router;
