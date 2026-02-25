/**
 * Shared helpers for vulnerable challenge routes.
 * Used to build user-specific flag strings for responses (when vuln is exploited).
 */

import { computeFlagToken } from "../../lib/flag.js";
import type { Request } from "express";

export function getClerkUserId(req: Request): string {
  const auth = (req as Request & { auth?: { userId: string } }).auth;
  if (!auth?.userId) throw new Error("Unauthorized");
  return auth.userId;
}

export function buildFlag(slug: string, difficulty: string, clerkUserId: string): string {
  const token = computeFlagToken(slug, difficulty, clerkUserId);
  return `FLAG{${slug}-${difficulty}-${token}}`;
}
