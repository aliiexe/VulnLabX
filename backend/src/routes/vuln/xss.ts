/**
 * Cross-Site Scripting (XSS) challenge (OWASP A03).
 * VULNERABLE: Reflected XSS - search param reflected unsanitized. Flag revealed when payload runs.
 * Difficulty: Easy = <script>, Medium = event handlers, Intermediate = obscure events, Hard = encoding/obscure.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { xssPasses } from "./difficulty-checks.js";

const slug = "xss";
const router = Router();

// Reflected search: returns HTML fragment that frontend may render unsanitized
router.get("/reflect", (req: Request, res: Response) => {
  const q = (req.query.q as string) ?? "";
  const difficulty = (req.query.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const passes = xssPasses(q, difficulty);
  res.json({
    query: q,
    message: `No results for: ${q}`,
    flagForCallback: passes ? flag : undefined,
  });
});

export const xss = router;
