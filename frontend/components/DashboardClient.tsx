"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PageSection } from "./PageSection";
import { IconChart, IconTrophy, IconBadge, IconActivity } from "./Icons";
import { useToast } from "./Toast";
import type { Progress } from "@/lib/api";

const emptyProgress: Progress = {
  user: { id: "", clerkUserId: "", displayName: null, email: null, joinedAt: "" },
  stats: { totalChallenges: 0, completed: 0, totalPoints: 0, attemptsCount: 0 },
  progress: [],
  badges: [],
};

export function DashboardClient() {
  const { getToken } = useAuth();
  const toast = useToast();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    (async () => {
      const token = await getToken();
      const res = await fetch("/api/v1/progress", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (cancelled) return;
      setLoading(false);
      if (res.ok) {
        const data = await res.json();
        setProgress(data);
      } else {
        setProgress(emptyProgress);
        const msg = res.status === 401 ? "Sign in to see your progress." : "Could not load progress. Is the backend running on port 4000?";
        setError(msg);
        toast.error(msg);
      }
    })().catch(() => {
      if (!cancelled) {
        setLoading(false);
        setProgress(emptyProgress);
        const msg = "Could not load progress. Is the backend running on port 4000?";
        setError(msg);
        toast.error(msg);
      }
    });
    return () => { cancelled = true; };
  }, [getToken]);

  if (loading && !progress) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="card h-24 animate-pulse" />
        <div className="card h-24 animate-pulse" />
        <div className="card h-24 animate-pulse" />
      </div>
    );
  }

  const data = progress ?? emptyProgress;
  const { stats, progress: list } = data;
  const completionPct = stats.totalChallenges > 0 ? Math.round((stats.completed / stats.totalChallenges) * 100) : 0;
  const slugToBadge: Record<string, string> = {
    "sql-injection": "SQL Apprentice",
    "xss": "XSS Hunter",
    "idor": "IDOR Specialist",
    "csrf": "CSRF Defender",
    "ssrf": "SSRF Explorer",
    "path-traversal": "Path Traversal",
    "command-injection": "Injection Specialist",
  };
  const earnedBadges = [...new Set([...data.badges, ...list.map((p) => slugToBadge[p.challengeSlug]).filter(Boolean)])];

  return (
    <div className="space-y-10">
      {error && (
        <div className="card border-amber-500/30 bg-amber-500/5 animate-fade-in-up animation-fill-both">
          <p className="text-amber-200">{error}</p>
          {error.includes("backend") && (
            <p className="mt-2 text-sm text-text-secondary">Start the backend: <code className="rounded bg-white/10 px-1">cd backend && npm run dev</code></p>
          )}
        </div>
      )}

      <PageSection
        title="Completion"
        subtitle="Overall lab progress"
        icon={<IconChart />}
        animate
      >
        <div className="card">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-text-secondary">Progress</span>
            <span className="text-sm font-semibold text-text-primary">{completionPct}%</span>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full bg-accent transition-all duration-300 ${completionPct > 0 ? "animate-pulse-glow" : ""}`}
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </PageSection>

      <PageSection
        title="Quick stats"
        subtitle="Challenges and points"
        icon={<IconTrophy />}
        animate
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="card transition-all hover:border-accent/30">
            <p className="text-sm font-medium text-text-secondary">Total challenges</p>
            <p className="mt-2 text-2xl font-semibold text-text-primary">{stats.totalChallenges}</p>
          </div>
          <div className="card transition-all hover:border-accent/30">
            <p className="text-sm font-medium text-text-secondary">Completed</p>
            <p className="mt-2 text-2xl font-semibold text-text-primary">{stats.completed}</p>
          </div>
          <div className="card transition-all hover:border-accent/30">
            <p className="text-sm font-medium text-text-secondary">Points</p>
            <p className="mt-2 text-2xl font-semibold text-accent">{stats.totalPoints}</p>
          </div>
        </div>
      </PageSection>

      {earnedBadges.length > 0 && (
        <PageSection
          title="Badges"
          subtitle="Earned from completed labs"
          icon={<IconBadge />}
          animate
        >
          <div className="card">
            <div className="flex flex-wrap gap-2">
              {earnedBadges.map((b) => (
                <span key={b} className="rounded-full bg-secondary-accent/20 px-3 py-1 text-sm font-medium text-secondary-accent">
                  {b}
                </span>
              ))}
            </div>
          </div>
        </PageSection>
      )}

      <PageSection
        title="Recent activity"
        subtitle="Latest completions"
        icon={<IconActivity />}
        animate
      >
        <div className="card">
          {list.length === 0 ? (
            <p className="text-sm text-text-secondary">No completed challenges yet.</p>
          ) : (
            <ul className="space-y-2">
              {list.slice(0, 5).map((p) => (
                <li key={`${p.challengeSlug}-${p.difficulty}`} className="flex items-center justify-between text-sm">
                  <span className="text-text-primary">{p.challengeTitle} ({p.difficulty})</span>
                  <span className="text-text-secondary">+{p.points} pts</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/rooms" className="mt-4 inline-flex items-center text-sm font-medium text-accent hover:underline">
            Browse labs
            <svg className="ml-1 h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </PageSection>
    </div>
  );
}
