/**
 * Clerk JWT verification for Express.
 * Uses clerkMiddleware so req.auth is set from Bearer token or cookie.
 */

import { clerkMiddleware, getAuth } from "@clerk/express";
import type { Request, Response, NextFunction } from "express";

// Re-export for use in index (apply to all routes that need Clerk context)
export { clerkMiddleware };

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const auth = getAuth(req);
  if (!auth.userId) {
    res.status(401).json({ error: "Unauthorized", message: "Missing or invalid token" });
    return;
  }
  (req as Request & { auth: { userId: string } }).auth = { userId: auth.userId };
  next();
}

export function getClerkUserId(req: Request): string {
  const auth = (req as Request & { auth?: { userId: string } }).auth;
  if (!auth?.userId) throw new Error("Unauthorized");
  return auth.userId;
}
