"use client";

import { useState } from "react";

type GetToken = () => Promise<string | null>;

type Props = { difficulty: string; getToken: GetToken };

const FAKE_POSTS = [
  { id: 1, title: "Welcome to our blog", author: "Admin", date: "2024-01-15" },
  { id: 2, title: "Security best practices", author: "Dev Team", date: "2024-01-14" },
  { id: 3, title: "Getting started with web development", author: "Alice", date: "2024-01-10" },
];

export function VulnBlog({ difficulty, getToken }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<unknown[] | null>(null);
  const [loading, setLoading] = useState(false);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResults(null);
    try {
      const token = await getToken();
      const res = await fetch(
        `/api/vuln/sql-injection/search?q=${encodeURIComponent(query)}&difficulty=${encodeURIComponent(difficulty)}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      const data = await res.json();
      setResults(Array.isArray(data.results) ? data.results : (data.results ? [data.results] : []));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-full h-full w-full flex-col bg-[#f5f5f5] font-sans text-[#1a1a1a]">
      {/* Mock site header */}
      <header className="shrink-0 border-b border-[#e0e0e0] bg-white shadow-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-bold text-[#333]">VulnBlog</h1>
          <nav className="flex gap-6 text-sm">
            <a href="#" className="text-[#555] hover:text-[#111]">Home</a>
            <a href="#" className="text-[#555] hover:text-[#111]">About</a>
          </nav>
        </div>
        <div className="border-t border-[#eee] bg-[#fafafa] px-6 py-3">
          <form onSubmit={search} className="mx-auto flex max-w-xl gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search users or posts…"
              className="flex-1 rounded border border-[#ddd] bg-white px-3 py-2 text-sm text-[#333] placeholder:text-[#999] focus:border-[#666] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded bg-[#333] px-4 py-2 text-sm font-medium text-white hover:bg-[#222] disabled:opacity-60"
            >
              {loading ? "Searching…" : "Search"}
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto flex-1 max-w-4xl px-6 py-8">
        {results === null ? (
          <>
            <h2 className="mb-4 text-lg font-semibold text-[#333]">Recent posts</h2>
            <ul className="space-y-4">
              {FAKE_POSTS.map((p) => (
                <li key={p.id} className="rounded-lg border border-[#e0e0e0] bg-white p-4 shadow-sm">
                  <h3 className="font-medium text-[#333]">{p.title}</h3>
                  <p className="mt-1 text-sm text-[#666]">By {p.author} · {p.date}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-[#888]">Use the search bar above to find users or content.</p>
          </>
        ) : (
          <>
            <h2 className="mb-4 text-lg font-semibold text-[#333]">
              Search results for &quot;{query}&quot;
            </h2>
            {results.length === 0 ? (
              <p className="rounded-lg border border-[#e0e0e0] bg-white p-6 text-[#666]">No results found.</p>
            ) : (
              <ul className="space-y-3">
                {results.map((r: unknown, i: number) => (
                  <li
                    key={i}
                    className="rounded-lg border border-[#e0e0e0] bg-white p-4 font-mono text-sm text-[#333]"
                  >
                    {typeof r === "object" && r !== null ? (
                      <pre className="whitespace-pre-wrap break-all">
                        {JSON.stringify(r, null, 2)}
                      </pre>
                    ) : (
                      String(r)
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
    </div>
  );
}
