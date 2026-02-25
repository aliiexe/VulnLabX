"use client";

import { useState } from "react";

type GetToken = () => Promise<string | null>;

type Props = { difficulty: string; getToken: GetToken };

export function VulnFetch({ difficulty, getToken }: Props) {
  const [url, setUrl] = useState("http://example.com");
  const [body, setBody] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setBody(null);
    try {
      const token = await getToken();
      const res = await fetch(
        `/api/vuln/ssrf/fetch?url=${encodeURIComponent(url)}&difficulty=${encodeURIComponent(difficulty)}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      const data = await res.json();
      setBody(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-full h-full w-full flex-col bg-[#f0f2f5] font-sans text-[#1c1e21]">
      <header className="shrink-0 border-b border-[#dddfe2] bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-bold text-[#1c1e21]">URL Preview</h1>
          <nav className="flex gap-4 text-sm text-[#65676b]">
            <a href="#" className="hover:text-[#1c1e21]">Home</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex-1 max-w-3xl px-6 py-8">
        <p className="text-[#65676b]">Fetch a URL and preview the response. Used for link previews.</p>
        <form onSubmit={fetchUrl} className="mt-4 flex gap-2">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="e.g. http://example.com"
            className="flex-1 rounded border border-[#dddfe2] bg-white px-3 py-2 text-[#1c1e21] placeholder:text-[#8a8d91] focus:border-[#1877f2] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded bg-[#1877f2] px-4 py-2 text-sm font-medium text-white hover:bg-[#166fe5] disabled:opacity-60"
          >
            {loading ? "Fetching…" : "Fetch"}
          </button>
        </form>
        {body && (
          <div className="mt-6 rounded border border-[#dddfe2] bg-white p-4 font-mono text-sm text-[#1c1e21]">
            <pre className="whitespace-pre-wrap break-all">{JSON.stringify(body, null, 2)}</pre>
          </div>
        )}
      </main>
    </div>
  );
}
