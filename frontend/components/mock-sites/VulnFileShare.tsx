"use client";

import { useState } from "react";

type GetToken = () => Promise<string | null>;

type Props = { difficulty: string; getToken: GetToken };

const SAMPLE_FILES = ["readme.txt", "docs.txt", "notes.txt"];

export function VulnFileShare({ difficulty, getToken }: Props) {
  const [file, setFile] = useState("readme.txt");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const download = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setContent("");
    try {
      const token = await getToken();
      const res = await fetch(
        `/api/vuln/path-traversal/download?file=${encodeURIComponent(file)}&difficulty=${encodeURIComponent(difficulty)}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      const data = await res.json();
      setContent(data.content ?? "");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-full h-full w-full flex-col bg-[#fafafa] font-sans text-[#202124]">
      <header className="shrink-0 border-b border-[#dadce0] bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-bold text-[#202124]">File Share</h1>
          <nav className="flex gap-4 text-sm text-[#5f6368]">
            <a href="#" className="hover:text-[#202124]">Home</a>
            <a href="#" className="hover:text-[#202124]">Docs</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex-1 max-w-3xl px-6 py-8">
        <h2 className="text-lg font-semibold text-[#202124]">Documents</h2>
        <p className="mt-1 text-sm text-[#5f6368]">Download a file by name. Enter the filename below.</p>

        <form onSubmit={download} className="mt-6 flex gap-2">
          <input
            type="text"
            value={file}
            onChange={(e) => setFile(e.target.value)}
            placeholder="e.g. readme.txt"
            className="flex-1 rounded border border-[#dadce0] bg-white px-3 py-2 text-[#202124] placeholder:text-[#80868b] focus:border-[#1a73e8] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded bg-[#1a73e8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1765cc] disabled:opacity-60"
          >
            {loading ? "Loading…" : "Download"}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          {SAMPLE_FILES.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFile(f)}
              className="rounded border border-[#dadce0] bg-white px-3 py-1.5 text-sm text-[#5f6368] hover:bg-[#f1f3f4]"
            >
              {f}
            </button>
          ))}
        </div>

        {content && (
          <div className="mt-6 rounded border border-[#dadce0] bg-white p-4">
            <p className="text-sm font-medium text-[#5f6368]">File content:</p>
            <pre className="mt-2 whitespace-pre-wrap break-all font-mono text-sm text-[#202124]">{content}</pre>
          </div>
        )}
      </main>
    </div>
  );
}
