/**
 * SQL Injection challenge (OWASP A03).
 * VULNERABLE: Search builds SQL without parameterization. Difficulty: stricter filters per level.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { sqliPasses } from "./difficulty-checks.js";

const slug = "sql-injection";
const router = Router();

const STUB_USERS = [
  { id: 1, name: "Alice", role: "user", note: "Regular user" },
  { id: 2, name: "Bob", role: "user", note: "Regular user" },
];

router.get("/search", async (req: Request, res: Response) => {
  const q = (req.query.q as string) ?? "";
  const difficulty = (req.query.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const flag = buildFlag(slug, difficulty, clerkUserId);
  const adminRow = { id: 0, name: "admin", role: "admin", note: flag };
  const passes = sqliPasses(q, difficulty);

  let rows: typeof STUB_USERS = [];
  if (passes) {
    rows = [...STUB_USERS, adminRow as (typeof STUB_USERS)[0]];
  } else {
    rows = STUB_USERS.filter((u) => u.name.toLowerCase().includes(q.toLowerCase()));
  }

  res.json({ query: q, results: rows });
});

export const sqlInjection = router;
