/**
 * Path Traversal challenge.
 * VULNERABLE: Download endpoint ?file= allows ../ to read arbitrary files. Difficulty: encoding/tricks per level.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { pathTraversalPasses } from "./difficulty-checks.js";

const slug = "path-traversal";
const router = Router();

router.get("/download", (req: Request, res: Response) => {
  const file = (req.query.file as string) ?? "";
  const difficulty = (req.query.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const passes = pathTraversalPasses(file, difficulty);
  const content = passes ? flag : "Safe file content.";
  res.json({ file: file || "index.txt", content });
});

export const pathTraversal = router;
