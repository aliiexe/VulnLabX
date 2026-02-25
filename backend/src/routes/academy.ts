/**
 * Academy - educational documentation for vulnerabilities.
 * Public list; article content for defensive learning.
 */

import { Router, Request, Response } from "express";
import { prisma } from "../lib/db.js";

export const academyRouter = Router();

// GET /api/v1/academy — list all articles
academyRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const articles = await prisma.academyArticle.findMany({
      orderBy: { createdAt: "asc" },
      select: { id: true, slug: true, title: true, category: true, difficulty: true },
    });
    res.json({ articles });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to list academy articles" });
  }
});

// GET /api/v1/academy/:slug — get one article (full content)
academyRouter.get("/:slug", async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const article = await prisma.academyArticle.findUnique({
      where: { slug },
    });
    if (!article) {
      res.status(404).json({ error: "Article not found" });
      return;
    }
    res.json(article);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to get article" });
  }
});
