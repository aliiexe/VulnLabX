/**
 * Creates a Solution row for every ChallengeVariant that doesn't have one.
 * Run after upgrading to "one solution per difficulty" if your DB was seeded before that.
 *
 * Usage: npx tsx scripts/backfill-solutions.ts
 */

import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_CONTENT = `# Example solution (this difficulty)

Complete the lab steps for this difficulty. The Academy explains the vulnerability; this is a short walkthrough. Find the flaw, obtain the flag, and submit it.`;

async function main() {
  const variants = await prisma.challengeVariant.findMany({
    include: { challenge: { select: { slug: true } }, solution: true },
  });
  let created = 0;
  for (const v of variants) {
    if (v.solution) continue;
    await prisma.solution.create({
      data: {
        challengeVariantId: v.id,
        content: DEFAULT_CONTENT,
        unlockCost: 50,
        cooldownMinutes: 30,
      },
    });
    console.log("Created solution for:", v.challenge.slug, v.difficulty);
    created++;
  }
  console.log("Done. Created", created, "solutions.");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
