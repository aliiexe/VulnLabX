/**
 * VulnLabX Backend - Express API for CTF challenges.
 * LOCAL USE ONLY. Contains intentionally vulnerable patterns for training.
 */

import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load .env from project root (VulnLabX/.env) so one file serves frontend + backend
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
// Also load backend/.env if present (overrides root)
dotenv.config({ path: path.resolve(__dirname, "../.env"), override: true });
// @clerk/express expects CLERK_PUBLISHABLE_KEY; root .env often has NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
if (!process.env.CLERK_PUBLISHABLE_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
  process.env.CLERK_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
}
import express, { type Request, type Response } from "express";
import cors from "cors";
import { clerkMiddleware, authMiddleware } from "./middleware/auth.js";
import { challengesRouter } from "./routes/challenges.js";
import { flagsRouter } from "./routes/flags.js";
import { hintsRouter } from "./routes/hints.js";
import { progressRouter } from "./routes/progress.js";
import { adminRouter } from "./routes/admin.js";
import { logRouter } from "./routes/log.js";
import { academyRouter } from "./routes/academy.js";
import { solutionsRouter } from "./routes/solutions.js";
import { vulnRouter } from "./routes/vuln/index.js";

const app = express();
const PORT = process.env.PORT ?? 4000;

app.use(cors({ origin: process.env.FRONTEND_ORIGIN ?? "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(clerkMiddleware());

// Health check (no auth)
app.get("/health", (_req: Request, res: Response) => res.json({ ok: true }));

// Public challenge list (metadata only)
app.use("/api/v1/challenges", challengesRouter);
// Public academy (documentation)
app.use("/api/v1/academy", academyRouter);

// Protected routes - require Clerk JWT
app.use("/api/v1/flags", authMiddleware, flagsRouter);
app.use("/api/v1/hint", authMiddleware, hintsRouter);
app.use("/api/v1/hints", authMiddleware, hintsRouter);
app.use("/api/v1/progress", authMiddleware, progressRouter);
app.use("/api/v1/solutions", authMiddleware, solutionsRouter);
app.use("/api/v1/admin", authMiddleware, adminRouter);
app.use("/api/v1/log", authMiddleware, logRouter);

// Intentionally vulnerable challenge endpoints (proxy from Next.js /api/vuln/*)
app.use("/api/vuln", vulnRouter);

app.listen(PORT, () => {
  console.log(`VulnLabX backend listening on http://localhost:${PORT}`);
});
