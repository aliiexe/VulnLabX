"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { DifficultySelector } from "./DifficultySelector";
import { useToast } from "./Toast";
import type { ChallengeDetail } from "@/lib/api";

const markdownProse =
  "prose prose-invert max-w-none text-sm prose-p:text-text-secondary prose-headings:text-text-primary prose-p:my-2 prose-ul:my-2 prose-li:my-0 prose-code:text-accent prose-code:bg-white/10 prose-code:px-1 prose-code:rounded";

type Props = { slug: string };

export function RoomClient({ slug }: Props) {
  const { getToken } = useAuth();
  const toast = useToast();
  const [detail, setDetail] = useState<ChallengeDetail | null>(null);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [variantId, setVariantId] = useState<string | null>(null);
  const router = useRouter();
  const [allVariants, setAllVariants] = useState<{ id: string; difficulty: string; points: number; maxHints: number }[]>([]);
  const [revealedHints, setRevealedHints] = useState<string[]>([]);
  const [maxHints, setMaxHints] = useState(3);
  const [hintLoading, setHintLoading] = useState(false);
  const [solutionOpen, setSolutionOpen] = useState(false);
  const [solutionContent, setSolutionContent] = useState<string | null>(null);
  const [solutionError, setSolutionError] = useState<string | null>(null);
  const [solutionLoading, setSolutionLoading] = useState(false);

  // Load challenge list and find by slug
  useEffect(() => {
    let cancelled = false;
    fetch("/api/v1/challenges")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const c = data.challenges?.find((x: { slug: string }) => x.slug === slug);
        if (!c) return;
        setChallengeId(c.id);
        setAllVariants(c.availableDifficulties ?? []);
        const firstDiff = c.availableDifficulties?.[0];
        if (firstDiff) {
          setDifficulty(firstDiff.difficulty);
          setVariantId(firstDiff.id);
          setMaxHints(Math.max(1, firstDiff.maxHints ?? 3));
        }
      });
    return () => { cancelled = true; };
  }, [slug]);

  // Load detail when challengeId and difficulty are set
  useEffect(() => {
    if (!challengeId || !difficulty) return;
    let cancelled = false;
    fetch(`/api/v1/challenges/${challengeId}?difficulty=${encodeURIComponent(difficulty)}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setDetail(data);
        setMaxHints(Math.max(1, data.variant?.maxHints ?? 3));
        if (data.variant?.id) setVariantId(data.variant.id);
      });
    return () => { cancelled = true; };
  }, [challengeId, difficulty]);

  // Load already-revealed hints for this variant so they stay consistent when returning to the room
  useEffect(() => {
    if (!variantId || !getToken) return;
    let cancelled = false;
    getToken()
      .then((token) => {
        if (!token || cancelled) return;
        return fetch(`/api/v1/hints/used?challengeVariantId=${encodeURIComponent(variantId)}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
      })
      .then((r) => (r && "json" in r ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.hints) && data.hints.length > 0) {
          setRevealedHints(data.hints);
          if (data.maxHints != null) setMaxHints(Math.max(1, data.maxHints));
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [variantId, getToken]);

  const handleSelectDifficulty = (d: string, id: string) => {
    setDifficulty(d);
    setVariantId(id);
    setRevealedHints([]);
    const selected = allVariants.find((v) => v.id === id);
    if (selected) setMaxHints(Math.max(1, selected.maxHints ?? 3));
  };

  const enterLab = () => {
    const d = difficulty ?? detail?.variant?.difficulty;
    if (d) router.push(`/rooms/${slug}/play?difficulty=${encodeURIComponent(d)}`);
  };

  const requestHint = async () => {
    if (hintLoading) return;
    const token = await getToken();
    const vId = variantId ?? detail?.variant?.id;
    if (!token) {
      toast.error("Sign in to reveal hints.");
      return;
    }
    if (!vId) {
      toast.error("Loading challenge… Try again in a moment.");
      return;
    }
    setHintLoading(true);
    try {
      const res = await fetch("/api/v1/hints/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ challengeVariantId: vId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const hint = typeof data.hint === "string" ? data.hint : "See the challenge description and instructions above for this difficulty.";
        setRevealedHints((prev) => [...prev, hint]);
        if (data.maxHints != null) setMaxHints(Math.max(1, data.maxHints));
      } else {
        const msg = data.error ?? data.message ?? (res.status === 401 ? "Sign in required" : "Could not load hint");
        toast.error(msg);
      }
    } catch {
      toast.error("Could not load hint. Try again.");
    } finally {
      setHintLoading(false);
    }
  };

  const unlockSolution = async () => {
    const token = await getToken();
    if (!token || !effectiveVariantId) return;
    setSolutionLoading(true);
    setSolutionError(null);
    const res = await fetch("/api/v1/solutions/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ challengeVariantId: effectiveVariantId }),
    });
    const data = await res.json();
    setSolutionLoading(false);
    if (data.unlocked && data.content) {
      setSolutionContent(data.content);
      setSolutionOpen(true);
    } else {
      const msg = data.message ?? data.error ?? "Could not unlock solution.";
      setSolutionError(msg);
      toast.error(msg);
    }
  };

  if (!challengeId && detail === null) {
    return (
      <div className="space-y-6">
        <p className="text-text-secondary">Loading room…</p>
      </div>
    );
  }

  const effectiveDifficulty = difficulty ?? detail?.variant?.difficulty ?? null;
  const effectiveVariantId = variantId ?? detail?.variant?.id ?? null;

  return (
    <div className="mx-auto w-full space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <Link
          href="/rooms"
          className="inline-flex items-center text-sm font-medium text-text-secondary transition-colors hover:text-accent"
        >
          <svg className="mr-1 h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Rooms
        </Link>
        <h1 className="text-2xl font-semibold text-text-primary sm:text-3xl">{detail?.title ?? slug}</h1>
      </div>

      {detail && (
        <>
          {/* Before you start — on the lab description page, not inside the lab */}
          <section className="rounded-xl border border-accent/20 bg-accent/5 p-6 shadow-sm">
            <h2 className="text-sm font-medium uppercase tracking-wide text-text-primary">Before you start</h2>
            <p className="mt-2 text-sm font-medium text-text-primary">
              Before you dive into the lab, check the Academy.
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              Read the documentation for this attack: what it is, how it works, and how to prevent it. Then use the lab to find and exploit the vulnerability yourself.
            </p>
            <Link
              href={`/academy/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
            >
              Open Academy: {detail.title}
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </Link>
          </section>

          <section className="rounded-xl border border-white/10 bg-surface p-6 shadow-sm">
            <h2 className="text-sm font-medium uppercase tracking-wide text-text-secondary">Description</h2>
            <p className="mt-2 text-text-secondary">{detail.description}</p>
            {detail.instructions && (
              <div className="mt-5 rounded-lg border border-white/10 bg-white/5 p-4">
                <h3 className="text-xs font-medium uppercase tracking-wide text-text-secondary">Instructions</h3>
                <div className={`mt-2 ${markdownProse}`}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{detail.instructions}</ReactMarkdown>
                </div>
              </div>
            )}
            <p className="mt-3 text-xs text-text-secondary">
              Flag format: <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-accent">{detail.flagFormat}</code>
            </p>
          </section>

          <section className="rounded-xl border border-white/10 bg-surface p-6 shadow-sm">
            <DifficultySelector
              difficulties={allVariants.length ? allVariants : (detail.variant ? [{ id: detail.variant.id, difficulty: detail.variant.difficulty, points: detail.variant.points, maxHints: detail.variant.maxHints }] : [])}
              selected={effectiveDifficulty}
              onSelect={handleSelectDifficulty}
            />
            {effectiveDifficulty && (
              <>
                <p className="mt-4 text-sm text-text-secondary">
                  You will be taken to a mock website (blog, portal, form, etc.). Find the flag in that environment, then submit it.
                </p>
                <button
                  type="button"
                  onClick={enterLab}
                  className="mt-4 btn-primary"
                >
                  Enter lab
                </button>
                <div className="mt-6 border-t border-white/10 pt-4">
                  <p className="text-sm font-medium text-text-primary">Hints</p>
                  <p className="mt-1 text-xs text-text-secondary">Using hints may reduce your maximum points. Reveal one at a time.</p>
                  <div className="mt-3 space-y-3">
                    {Array.from({ length: Math.max(1, maxHints) }, (_, i) => i + 1).map((n) => (
                      <div key={n} className="rounded-lg border border-white/10 bg-white/5 p-3">
                        {revealedHints[n - 1] ? (
                          <div className={`${markdownProse}`}>
                            <span className="text-xs font-medium text-accent">Hint {n}</span>
                            <div className="mt-1">
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>{revealedHints[n - 1]}</ReactMarkdown>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={requestHint}
                            disabled={hintLoading || revealedHints.length < n - 1}
                            className="btn-secondary w-full text-left"
                          >
                            {hintLoading && revealedHints.length === n - 1
                              ? "Loading…"
                              : `Reveal hint ${n}`}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>

          <section className="rounded-xl border border-white/10 bg-surface p-6 shadow-sm">
            <h2 className="text-lg font-medium text-text-primary">Example solution</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Step-by-step walkthrough for this difficulty. The Academy covers the vulnerability itself; this is an example of how to solve the lab and get the flag.
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Unlock after completing the challenge, spending points, or waiting 30 min after first attempt.
            </p>
            <button
              type="button"
              onClick={unlockSolution}
              disabled={solutionLoading}
              className="btn-secondary mt-4"
            >
              {solutionLoading ? "Checking…" : "Unlock example solution"}
            </button>
            {solutionError && <p className="mt-2 text-sm text-accent">{solutionError}</p>}
          </section>
        </>
      )}

      {solutionOpen && solutionContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setSolutionOpen(false)}>
          <div className="card-elevated max-h-[80vh] max-w-2xl overflow-auto p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-medium text-text-primary">Example solution</h3>
            <p className="mt-1 text-xs text-text-secondary">Walkthrough for this difficulty — how to get the flag, not vulnerability theory.</p>
            <div className={`mt-4 ${markdownProse}`}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{solutionContent}</ReactMarkdown>
            </div>
            <button type="button" onClick={() => setSolutionOpen(false)} className="mt-6 btn-primary">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
