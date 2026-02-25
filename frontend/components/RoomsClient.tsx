"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useState, useMemo } from "react";
import { RoomCard } from "./RoomCard";
import { PageSection } from "./PageSection";
import { IconFlask } from "./Icons";
import type { Challenge, Progress } from "@/lib/api";

type StatusFilter = "all" | "completed" | "uncompleted";

export function RoomsClient() {
  const { getToken } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [textFilter, setTextFilter] = useState("");
  const [vulnFilter, setVulnFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [challengesError, setChallengesError] = useState<string | null>(null);

  useEffect(() => {
    setChallengesError(null);
    (async () => {
      try {
        const [listRes, progressRes] = await Promise.all([
          fetch("/api/v1/challenges"),
          getToken().then((token) =>
            fetch("/api/v1/progress", { headers: token ? { Authorization: `Bearer ${token}` } : {} })
          ),
        ]);
        if (listRes.ok) {
          const data = await listRes.json();
          setChallenges(data.challenges ?? []);
        } else {
          setChallengesError("Could not load labs. Is the backend running on port 4000?");
        }
        if (progressRes.ok) setProgress(await progressRes.json());
      } catch {
        setChallengesError("Could not load labs. Is the backend running on port 4000?");
      }
    })();
  }, [getToken]);

  const completedSlugs = useMemo(
    () => new Set(progress?.progress.map((p) => p.challengeSlug) ?? []),
    [progress]
  );

  const vulnerabilityTypes = useMemo(() => {
    const set = new Set(challenges.map((c) => c.vulnerabilityType).filter(Boolean));
    return Array.from(set).sort();
  }, [challenges]);

  const filtered = useMemo(() => {
    let list = challenges;
    if (textFilter.trim()) {
      const q = textFilter.toLowerCase();
      list = list.filter(
        (c) =>
          c.vulnerabilityType.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.description?.toLowerCase().includes(q)
      );
    }
    if (vulnFilter) {
      list = list.filter((c) => c.vulnerabilityType === vulnFilter);
    }
    if (statusFilter === "completed") {
      list = list.filter((c) => completedSlugs.has(c.slug));
    } else if (statusFilter === "uncompleted") {
      list = list.filter((c) => !completedSlugs.has(c.slug));
    }
    return list;
  }, [challenges, textFilter, vulnFilter, statusFilter, completedSlugs]);

  const completedFiltered = useMemo(
    () => filtered.filter((c) => completedSlugs.has(c.slug)),
    [filtered, completedSlugs]
  );

  return (
    <div className="space-y-10">
      <PageSection
        title="Vulnerable labs"
        subtitle="Pick a challenge by type and difficulty"
        icon={<IconFlask />}
        animate
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="relative w-full sm:max-w-xs">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search by name or type..."
                value={textFilter}
                onChange={(e) => setTextFilter(e.target.value)}
                className="input-appearance w-full py-2.5 pl-10 pr-4"
              />
            </div>
            <select
              value={vulnFilter}
              onChange={(e) => setVulnFilter(e.target.value)}
              className="input-appearance w-full sm:w-48"
              aria-label="Filter by vulnerability type"
            >
              <option value="">All types</option>
              {vulnerabilityTypes.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
            <div className="flex rounded-lg border border-white/10 bg-surface-elevated p-1" role="group" aria-label="Filter by status">
              {(["all", "uncompleted", "completed"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    statusFilter === s
                      ? "bg-accent/20 text-accent"
                      : "text-text-secondary hover:bg-white/5 hover:text-text-primary"
                  }`}
                >
                  {s === "all" ? "All" : s === "completed" ? "Completed" : "Not done"}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <RoomCard
                key={c.id}
                slug={c.slug}
                title={c.title}
                description={c.description}
                vulnerabilityType={c.vulnerabilityType}
                completed={completedSlugs.has(c.slug)}
                difficulties={c.availableDifficulties}
              />
            ))}
          </div>

          {!challengesError && filtered.length === 0 && challenges.length > 0 && (
            <p className="text-sm text-text-secondary">No labs match. Try changing filters or search.</p>
          )}
        </div>
      </PageSection>

      {completedFiltered.length > 0 && statusFilter !== "completed" && (
        <PageSection
          title="Completed labs"
          subtitle="Labs you have finished"
          icon={<IconFlask />}
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {completedFiltered.map((c) => (
              <RoomCard
                key={c.id}
                slug={c.slug}
                title={c.title}
                description={c.description}
                vulnerabilityType={c.vulnerabilityType}
                completed
                difficulties={c.availableDifficulties}
              />
            ))}
          </div>
        </PageSection>
      )}

      {challengesError && (
        <div className="card border-amber-500/30 bg-amber-500/5">
          <p className="text-amber-200">{challengesError}</p>
          <p className="mt-2 text-sm text-text-secondary">Start the backend: <code className="rounded bg-white/10 px-1">cd backend && npm run dev</code></p>
        </div>
      )}
      {!challengesError && challenges.length === 0 && (
        <div className="card border-white/10">
          <p className="text-text-secondary">No labs yet. Seed the database first.</p>
          <p className="mt-2 text-sm text-text-secondary">From project root: <code className="rounded bg-white/10 px-1">cd backend && npx prisma db push && npx prisma db seed</code></p>
        </div>
      )}
    </div>
  );
}
