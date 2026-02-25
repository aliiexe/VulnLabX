/**
 * Command Injection challenge.
 * VULNERABLE: User input passed to simulated exec. Difficulty: Easy = ;, Medium = | or `, etc.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { cmdInjectionPasses } from "./difficulty-checks.js";

const slug = "command-injection";
const router = Router();

router.post("/run", (req: Request, res: Response) => {
  const difficulty = (req.body?.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const cmd = (req.body?.cmd as string) ?? "";
  const passes = cmdInjectionPasses(cmd, difficulty);
  const output = passes
    ? `Simulated execution result: ${flag}`
    : `Simulated execution result: ping ${cmd || "(empty)"}`;
  res.json({ output });
});

export const commandInjection = router;
