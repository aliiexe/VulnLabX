/**
 * Safe lab logging endpoint (for Security Logging challenge).
 * Writes to DB only; no sensitive data in logs in production.
 */

import { Router, Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { getClerkUserId } from "../middleware/auth.js";
import { getOrCreateUser, prisma } from "../lib/db.js";

export const logRouter = Router();

logRouter.post("/", async (req: Request, res: Response) => {
  try {
    const clerkUserId = getClerkUserId(req);
    await getOrCreateUser(clerkUserId);
    const { message, level = "info", meta } = req.body as { message?: string; level?: string; meta?: Record<string, unknown> };
    // In a real app you'd write to a logs table; here we use AdminLog for simulation
    await prisma.adminLog.create({
      data: {
        action: "lab_log",
        details: { message: message ?? "no message", level, meta: meta ?? {} } as Prisma.InputJsonValue,
      },
    });
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});
