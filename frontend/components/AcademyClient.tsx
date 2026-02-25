"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageSection } from "./PageSection";
import { IconBook } from "./Icons";
import { useToast } from "./Toast";

type Article = { id: string; slug: string; title: string; category: string; difficulty: string | null };

export function AcademyClient() {
  const toast = useToast();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    fetch("/api/v1/academy")
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load");
        return r.json();
      })
      .then((data) => {
        setArticles(data.articles ?? []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        const msg = "Could not load academy. Is the backend running on port 4000?";
        setError(msg);
        toast.error(msg);
      });
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="card h-32 animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="card border-amber-500/30 bg-amber-500/5">
        <p className="text-amber-200">{error}</p>
        <p className="mt-2 text-sm text-text-secondary">Start the backend: <code className="rounded bg-white/10 px-1">cd backend && npm run dev</code></p>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="card border-white/10">
        <p className="text-text-secondary">No academy articles yet.</p>
        <p className="mt-2 text-sm text-text-secondary">Seed the database: <code className="rounded bg-white/10 px-1">cd backend && npx prisma db seed</code></p>
      </div>
    );
  }

  return (
    <PageSection
      title="Documentation"
      subtitle="Learn each vulnerability before practicing"
      icon={<IconBook />}
      animate
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a) => (
          <Link key={a.id} href={`/academy/${a.slug}`} className="group block">
            <div className="card flex h-full flex-col transition-all duration-200 group-hover:border-white/15 group-hover:shadow-lg">
              <h3 className="font-semibold text-text-primary transition-colors group-hover:text-accent">
                {a.title}
              </h3>
              <p className="mt-1.5 text-sm text-text-secondary">{a.category}</p>
              {a.difficulty && (
                <span className="mt-2 inline-block w-fit rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                  {a.difficulty}
                </span>
              )}
              <span className="mt-4 block border-t border-white/5 pt-4 text-sm font-medium text-accent group-hover:text-accent/90">
                Read more
                <svg className="ml-1.5 inline-block h-4 w-4 shrink-0 align-middle transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </Link>
        ))}
      </div>
    </PageSection>
  );
}
