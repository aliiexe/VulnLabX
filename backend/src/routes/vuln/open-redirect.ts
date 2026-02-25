/**
 * Open Redirect challenge.
 * VULNERABLE: Redirect URL from user; internal admin callback exposes token. Difficulty: encoding/tricks per level.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { openRedirectPasses } from "./difficulty-checks.js";

const slug = "open-redirect";
const router = Router();

router.get("/redirect", (req: Request, res: Response) => {
  const url = (req.query.url as string) ?? "/";
  const difficulty = (req.query.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const passes = openRedirectPasses(url, difficulty);
  if (passes) {
    return res.json({ redirect: false, token: flag });
  }
  res.redirect(302, url || "/");
});

export const openRedirect = router;
