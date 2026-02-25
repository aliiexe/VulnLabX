/**
 * Insecure File Upload challenge.
 * VULNERABLE: Upload accepts HTML; served file contains flag. Difficulty: extension/content checks per level.
 * LOCAL USE ONLY. Do not deploy to production.
 */

import { Router, Request, Response } from "express";
import { getClerkUserId, buildFlag } from "./helpers.js";
import { fileUploadPasses } from "./difficulty-checks.js";

const slug = "file-upload";
const router = Router();

const uploadedFiles: Map<string, { content: string; flag?: string }> = new Map();

router.post("/upload", (req: Request, res: Response) => {
  const difficulty = (req.body?.difficulty as string) ?? "Easy";
  let clerkUserId: string;
  try {
    clerkUserId = getClerkUserId(req);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const flag = buildFlag(slug, difficulty, clerkUserId);
  const name = (req.body?.filename as string) ?? "upload.html";
  const content = (req.body?.content as string) ?? "";
  const passes = fileUploadPasses(name, content, difficulty);
  const id = `file-${Date.now()}`;
  const toStore = passes ? content + "\n<!-- " + flag + " -->" : content;
  uploadedFiles.set(id, { content: toStore, flag: passes ? flag : undefined });
  res.json({ id, filename: name });
});

router.get("/file/:id", (req: Request, res: Response) => {
  const entry = uploadedFiles.get(req.params.id);
  const content = entry?.content ?? "";
  res.type("text/html").send(content);
});

export const fileUpload = router;
