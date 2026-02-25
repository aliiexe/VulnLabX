/**
 * API client for VulnLabX backend. Uses Next.js rewrites so /api/v1 and /api/vuln hit Express.
 */

async function getToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  // Clerk stores session token; we need to pass it to our backend. Use Clerk's getToken from client.
  return null;
}

export async function apiFetch(path: string, options: RequestInit = {}, token?: string | null): Promise<Response> {
  const url = path.startsWith("http") ? path : path;
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return fetch(url, { ...options, headers });
}

export type Challenge = {
  id: string;
  slug: string;
  title: string;
  description: string;
  vulnerabilityType: string;
  availableDifficulties: { id: string; difficulty: string; points: number; maxHints: number }[];
};

export type ChallengeDetail = {
  id: string;
  slug: string;
  title: string;
  description: string;
  vulnerabilityType: string;
  instructions: string | null;
  variant: {
    id: string;
    difficulty: string;
    points: number;
    maxHints: number;
    hintTexts: string[];
  };
  flagFormat: string;
};

export type Progress = {
  user: { id: string; clerkUserId: string; displayName: string | null; email: string | null; joinedAt: string };
  stats: { totalChallenges: number; completed: number; totalPoints: number; attemptsCount: number };
  progress: Array<{
    challengeSlug: string;
    challengeTitle: string;
    vulnerabilityType: string;
    difficulty: string;
    points: number;
    completedAt: string;
    hintsUsed: number;
  }>;
  badges: string[];
};
