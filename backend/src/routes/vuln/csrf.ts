/**
 * CSRF challenge.
 * VULNERABLE: State-changing action accepts requests without CSRF token. Difficulty: Easy = any POST, Hard = need token.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { csrfPasses } from "./difficulty-checks.js";

const slug = "csrf";
const router = Router();

router.post("/transfer", (req: Request, res: Response) => {
  const difficulty = (req.body?.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const passes = csrfPasses(req.body, req.headers, difficulty);
  const { to, amount } = req.body ?? {};
  res.json({
    success: true,
    message: `Transferred ${amount ?? 0} to ${to ?? "unknown"}`,
    flag: passes ? flag : undefined,
  });
});

export const csrf = router;
