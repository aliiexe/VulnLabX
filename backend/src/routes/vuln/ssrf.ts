/**
 * SSRF challenge.
 * VULNERABLE: Fetches URL from user; internal metadata simulated. Difficulty: blocklist tightens per level.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { ssrfPasses } from "./difficulty-checks.js";

const slug = "ssrf";
const router = Router();

const MOCK_METADATA = { "internal-host": "http://169.254.169.254/latest/meta-data/" };

router.get("/fetch", (req: Request, res: Response) => {
  const url = (req.query.url as string) ?? "";
  const difficulty = (req.query.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const passes = ssrfPasses(url, difficulty);
  const body = passes ? { ...MOCK_METADATA, flag } : { content: "External response" };
  res.json(body);
});

export const ssrf = router;
