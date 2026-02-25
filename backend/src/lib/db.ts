/**
 * Prisma client singleton and user sync from Clerk.
 */

import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

export type Difficulty = "Easy" | "Medium" | "Intermediate" | "Hard" | "VeryHard";

const ADMIN_CLERK_USER_IDS = (process.env.ADMIN_CLERK_USER_IDS ?? process.env.ALLOWED_ADMIN_IDS ?? "")
  .split(",")
  .map((id) => id.trim())
  .filter(Boolean);

/**
 * Get or create User by clerkUserId.
 * If clerkUserId is in ADMIN_CLERK_USER_IDS (env), user.isAdmin is set to true.
 */
export async function getOrCreateUser(clerkUserId: string, data?: { displayName?: string; email?: string }) {
  let user = await prisma.user.findUnique({ where: { clerkUserId } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        clerkUserId,
        displayName: data?.displayName ?? null,
        email: data?.email ?? null,
        isAdmin: ADMIN_CLERK_USER_IDS.includes(clerkUserId),
      },
    });
  } else if (ADMIN_CLERK_USER_IDS.includes(clerkUserId) && !user.isAdmin) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { isAdmin: true },
    });
  }
  return user;
}
