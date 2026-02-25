/**
 * Secure flag verification using HMAC-based deterministic tokens.
 * Flags are never stored in plaintext. Format: FLAG{slug-difficulty-<8hex>}
 * where 8hex = first 8 chars of HMAC_SHA256(secret, slug|difficulty|clerkUserId).
 */

import { createHmac, timingSafeEqual } from "crypto";

const SECRET = process.env.FLAG_SECRET ?? "dev-flag-secret-change-in-prod";
const FLAG_PREFIX = "FLAG{";
const FLAG_SUFFIX = "}";

/**
 * Compute the expected 8-char hex token for a user/challenge/difficulty.
 * Used server-side only; never sent to client until after correct submission.
 */
export function computeFlagToken(slug: string, difficulty: string, clerkUserId: string): string {
  const payload = `${slug}|${difficulty}|${clerkUserId}`;
  const hmac = createHmac("sha256", SECRET).update(payload).digest("hex");
  return hmac.slice(0, 8);
}

/**
 * Expected flag format string shown to users (no actual token).
 */
export function getFlagFormatExample(slug: string, difficulty: string): string {
  return `${FLAG_PREFIX}${slug}-${difficulty}-<token>${FLAG_SUFFIX}`;
}

/**
 * Parse submitted flag string into slug, difficulty, token.
 * Returns null if format is invalid.
 */
export function parseFlag(flag: string): { slug: string; difficulty: string; token: string } | null {
  if (typeof flag !== "string") return null;
  const trimmed = flag.trim();
  if (!trimmed.startsWith(FLAG_PREFIX) || !trimmed.endsWith(FLAG_SUFFIX)) return null;
  const inner = trimmed.slice(FLAG_PREFIX.length, -FLAG_SUFFIX.length);
  const parts = inner.split("-");
  if (parts.length < 3) return null;
  const token = parts[parts.length - 1];
  const difficulty = parts[parts.length - 2];
  const slug = parts.slice(0, -2).join("-");
  if (!/^[a-f0-9]{8}$/i.test(token)) return null;
  return { slug, difficulty, token };
}

/**
 * Constant-time comparison of submitted token vs expected.
 */
export function verifyFlag(
  submittedFlag: string,
  slug: string,
  difficulty: string,
  clerkUserId: string
): boolean {
  const parsed = parseFlag(submittedFlag);
  if (!parsed || parsed.slug !== slug) return false;
  if (parsed.difficulty.toLowerCase() !== difficulty.toLowerCase()) return false;
  const expected = computeFlagToken(slug, difficulty, clerkUserId);
  if (parsed.token.length !== expected.length) return false;
  try {
    return timingSafeEqual(Buffer.from(parsed.token, "hex"), Buffer.from(expected, "hex"));
  } catch {
    return false;
  }
}
