"use client";

import { useState } from "react";

type GetToken = () => Promise<string | null>;

type Props = { difficulty: string; getToken: GetToken };

export function VulnComments({ difficulty, getToken }: Props) {
  const [comment, setComment] = useState("");
  const [reflected, setReflected] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setLoading(true);
    setReflected("");
    try {
      const token = await getToken();
      const res = await fetch(
        `/api/vuln/xss/reflect?q=${encodeURIComponent(comment)}&difficulty=${encodeURIComponent(difficulty)}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      const data = await res.json();
      setReflected(data.flagForCallback ?? data.message ?? "");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-full h-full w-full flex-col bg-[#f8f9fa] font-sans text-[#212529]">
      <header className="shrink-0 border-b border-[#dee2e6] bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-bold text-[#212529]">VulnNews</h1>
          <nav className="flex gap-4 text-sm text-[#6c757d]">
            <a href="#" className="hover:text-[#212529]">Home</a>
            <a href="#" className="hover:text-[#212529]">Contact</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex-1 max-w-3xl px-6 py-8">
        <article className="mb-8 rounded-lg border border-[#dee2e6] bg-white p-6">
          <h2 className="text-lg font-semibold text-[#212529]">Sample article</h2>
          <p className="mt-2 text-[#6c757d]">
            This is a mock news site. Leave a comment below. Your comment may be displayed on the page.
          </p>
        </article>

        <section className="rounded-lg border border-[#dee2e6] bg-white p-6">
          <h2 className="text-lg font-semibold text-[#212529]">Comments</h2>
          <form onSubmit={submit} className="mt-4">
            <label htmlFor="comment" className="block text-sm font-medium text-[#495057]">
              Your comment
            </label>
            <textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Write a comment…"
              className="mt-1 w-full rounded border border-[#ced4da] bg-white px-3 py-2 text-[#212529] placeholder:text-[#adb5bd] focus:border-[#80bdff] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-2 rounded bg-[#0d6efd] px-4 py-2 text-sm font-medium text-white hover:bg-[#0b5ed7] disabled:opacity-60"
            >
              {loading ? "Posting…" : "Post comment"}
            </button>
          </form>

          {reflected && (
            <div className="mt-6 border-t border-[#dee2e6] pt-4">
              <p className="text-sm font-medium text-[#6c757d]">Preview / last comment:</p>
              <div
                className="mt-2 rounded border border-[#dee2e6] bg-[#f8f9fa] p-3 text-sm text-[#212529]"
                dangerouslySetInnerHTML={{ __html: reflected }}
              />
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
