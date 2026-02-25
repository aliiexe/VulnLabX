"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MockSite } from "./mock-sites/MockSite";
import { FlagInput } from "./FlagInput";

type ChallengeDetail = {
  description: string;
  instructions: string | null;
  flagFormat: string;
};

type Props = { slug: string; difficulty?: string };

export function LabPlayClient({ slug, difficulty: difficultyParam }: Props) {
  const router = useRouter();
  const { getToken } = useAuth();
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [title, setTitle] = useState<string>("");
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [detail, setDetail] = useState<ChallengeDetail | null>(null);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/v1/challenges")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const c = data.challenges?.find((x: { slug: string }) => x.slug === slug);
        if (c) {
          setChallengeId(c.id);
          setTitle(c.title ?? slug);
          const d = difficultyParam ?? c.availableDifficulties?.[0]?.difficulty;
          setDifficulty(d ?? null);
        }
      });
    return () => { cancelled = true; };
  }, [slug, difficultyParam]);

  useEffect(() => {
    if (!challengeId || !difficulty) return;
    let cancelled = false;
    fetch(`/api/v1/challenges/${challengeId}?difficulty=${encodeURIComponent(difficulty)}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setDetail({
          description: data.description ?? "",
          instructions: data.instructions ?? null,
          flagFormat: data.flagFormat ?? `FLAG{${slug}-${difficulty}-<token>}`,
        });
      });
    return () => { cancelled = true; };
  }, [challengeId, difficulty, slug]);

  const handleSubmitFlag = async (flag: string) => {
    const token = await getToken();
    if (!token || !challengeId || !difficulty) return { success: false, message: "Missing context" };
    const res = await fetch("/api/v1/flags/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ challengeId, difficulty, flag }),
    });
    const data = await res.json();
    if (data.success) setSuccess(true);
    return { success: data.success, message: data.message, pointsEarned: data.pointsEarned };
  };

  if (!challengeId && !title) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-text-secondary">Loading lab…</p>
      </div>
    );
  }

  if (!difficulty) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6">
        <p className="text-text-secondary">Select a difficulty first.</p>
        <Link href={`/rooms/${slug}`} className="btn-primary">
          Back to challenge
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex shrink-0 items-center justify-between border-b border-white/10 bg-surface px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Link
            href={`/rooms/${slug}`}
            className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-accent"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Exit lab
          </Link>
          <span className="h-4 w-px shrink-0 bg-white/20" aria-hidden />
          <span className="min-w-0 truncate text-sm font-semibold text-text-primary">
            {title}
          </span>
          <span className="shrink-0 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs font-medium text-text-secondary">
            {difficulty}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSubmitOpen(true)}
          className="btn-primary ml-3 shrink-0 text-sm"
        >
          Submit flag
        </button>
      </header>

      {/* Mock website — fixed height so mock background fills to bottom, no black gap */}
      <main className="flex h-[calc(100vh-3.5rem)] flex-col overflow-auto">
        <div className="h-full min-h-0 w-full">
          <MockSite slug={slug} difficulty={difficulty} getToken={getToken} />
        </div>
      </main>

      {/* Submit flag modal */}
      {submitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => !success && setSubmitOpen(false)}
        >
          <div
            className="card-elevated w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-text-primary">Submit flag</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Enter the flag you found in the lab environment.
            </p>
            <div className="mt-4">
              <FlagInput
                onSubmit={handleSubmitFlag}
                disabled={success}
              />
            </div>
            {success && (
              <p className="mt-3 text-sm font-medium text-secondary-accent">
                Correct! Challenge completed.
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                setSubmitOpen(false);
                if (success) router.push(`/rooms/${slug}`);
              }}
              className="btn-secondary mt-4 w-full"
            >
              {success ? "Back to challenge" : "Cancel"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
