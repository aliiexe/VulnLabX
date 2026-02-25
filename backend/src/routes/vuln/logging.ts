/**
 * Security Logging & Monitoring Failures (OWASP A09).
 * VULNERABLE: Sensitive header is logged; logs viewer exposes it. Difficulty: which header name/value passes.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { loggingPasses } from "./difficulty-checks.js";

const slug = "logging";
const router = Router();

type LogEntry = { message: string; headerName: string; headerValue: string };
const stubLogs: LogEntry[] = [];

// Find the first header that looks like a "flag" header (for logging)
function getFlagHeader(req: Request): { name: string; value: string } | null {
  const flagNames = [
    "x-flag",
    "x-forwarded-flag",
    "x-real-flag",
    "flag",
    "x-debug-token",
    "authorization",
  ];
  for (const name of flagNames) {
    const val = req.headers[name];
    if (val && typeof val === "string") return { name, value: val };
    if (Array.isArray(val) && val[0]) return { name, value: val[0] };
  }
  return null;
}

router.get("/visit", (req: Request, res: Response) => {
  const difficulty = (req.query.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const sent = getFlagHeader(req);
  const headerName = sent?.name ?? "x-flag";
  const headerValue = sent?.value ?? flag;
  stubLogs.push({ message: "visit", headerName, headerValue });
  res.json({ ok: true });
});

router.get("/logs", (req: Request, res: Response) => {
  const difficulty = (req.query.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const last = stubLogs[stubLogs.length - 1];
  const passes = last ? loggingPasses(last.headerValue, last.headerName, difficulty) : false;
  const displayLogs = last ? [{ message: last.message, headers: { [last.headerName]: last.headerValue } }] : [];
  res.json({ logs: displayLogs, flag: passes ? flag : undefined });
});

export const logging = router;
