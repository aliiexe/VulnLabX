/**
 * Broken Access Control / IDOR challenge (OWASP A01).
 * VULNERABLE: GET /user/:id returns any user's data. Difficulty: Easy = id 42, Hard = encoded/obscure id.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { idorPasses } from "./difficulty-checks.js";

const slug = "idor";
const router = Router();

router.get("/user/:id", (req: Request, res: Response) => {
  const id = req.params.id;
  const difficulty = (req.query.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const passes = idorPasses(id, difficulty);
  if (passes) {
    return res.json({ id: 42, name: "Other User", email: "other@example.com", flag });
  }
  res.json({ id: 1, name: "Current User", email: "you@example.com", flag: null });
});

export const idor = router;
