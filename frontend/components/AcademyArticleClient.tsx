"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AnimatedSection } from "./AnimatedSection";
import { AttackFlowDiagram } from "./AttackFlowDiagram";

type Props = { slug: string };

type Article = {
  id: string;
  slug: string;
  title: string;
  category: string;
  content: string;
  difficulty: string | null;
};

export function AcademyArticleClient({ slug }: Props) {
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`/api/v1/academy/${slug}`)
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then(setArticle)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="card h-64 animate-pulse" />;
  if (error || !article) {
    return (
      <div className="card">
        <p className="text-text-secondary">Article not found.</p>
        <Link href="/academy" className="mt-4 inline-block text-accent hover:underline">Back to Academy</Link>
      </div>
    );
  }

  return (
    <article className="space-y-8">
      <AnimatedSection>
        <header>
          <h1 className="text-3xl font-medium text-text-primary">{article.title}</h1>
          <p className="mt-2 text-text-secondary">{article.category}</p>
          {article.difficulty && (
            <span className="mt-2 inline-block rounded bg-white/5 px-2 py-0.5 text-xs text-text-secondary">
              {article.difficulty}
            </span>
          )}
        </header>
      </AnimatedSection>

      <AttackFlowDiagram slug={article.slug} />

      <div className="academy-content max-w-none">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => (
              <AnimatedSection as="h1" className="!mt-10 !mb-4 text-2xl font-semibold text-text-primary">
                {children}
              </AnimatedSection>
            ),
            a: ({ href, children }) => (
              href?.startsWith("/") ? (
                <Link href={href} className="text-accent hover:underline">{children}</Link>
              ) : (
                <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{children}</a>
              )
            ),
            h2: ({ children }) => (
              <AnimatedSection as="h2" className="!mt-10 !mb-3 text-xl font-semibold text-text-primary">
                {children}
              </AnimatedSection>
            ),
            h3: ({ children }) => (
              <AnimatedSection as="h3" delay={0.05} className="!mt-8 !mb-2 text-lg font-medium text-text-primary">
                {children}
              </AnimatedSection>
            ),
            p: ({ children }) => (
              <AnimatedSection as="p" delay={0.03} className="my-4 leading-relaxed text-text-secondary">
                {children}
              </AnimatedSection>
            ),
            ul: ({ children }) => (
              <AnimatedSection as="ul" delay={0.05} className="my-4 pl-6 text-text-secondary">
                {children}
              </AnimatedSection>
            ),
            ol: ({ children }) => (
              <AnimatedSection as="ol" delay={0.05} className="my-4 pl-6 text-text-secondary">
                {children}
              </AnimatedSection>
            ),
            table: ({ children }) => (
              <AnimatedSection as="div" delay={0.05} className="my-6 overflow-x-auto">
                <table className="w-full border-collapse text-sm text-text-secondary">{children}</table>
              </AnimatedSection>
            ),
            pre: ({ children }) => (
              <AnimatedSection as="div" delay={0.05} className="my-6 overflow-x-auto rounded-lg border border-white/10 bg-surface-elevated p-4 text-sm">
                <pre className="p-0 font-mono text-text-primary">{children}</pre>
              </AnimatedSection>
            ),
            blockquote: ({ children }) => (
              <AnimatedSection as="blockquote" delay={0.04} className="my-4 border-l-4 border-white/20 pl-4 italic text-text-secondary">
                {children}
              </AnimatedSection>
            ),
            hr: () => (
              <AnimatedSection as="hr" className="my-8 border-white/10" />
            ),
          }}
        >
          {article.content}
        </ReactMarkdown>
      </div>

      <AnimatedSection delay={0.1}>
        <div className="border-t border-white/5 pt-8">
          <Link href={`/rooms/${article.slug}`} className="btn-primary">
            Practice in lab →
          </Link>
        </div>
      </AnimatedSection>
    </article>
  );
}
