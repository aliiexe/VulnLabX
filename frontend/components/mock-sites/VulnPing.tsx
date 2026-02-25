"use client";

import { useState } from "react";

type GetToken = () => Promise<string | null>;

type Props = { difficulty: string; getToken: GetToken };

export function VulnPing({ difficulty, getToken }: Props) {
  const [host, setHost] = useState("127.0.0.1");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setOutput("");
    try {
      const token = await getToken();
      const res = await fetch("/api/vuln/command-injection/run", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ cmd: host, difficulty }),
      });
      const data = await res.json();
      setOutput(data.output ?? "");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-full h-full w-full flex-col bg-[#1e1e1e] font-mono text-[#d4d4d4]">
      <header className="shrink-0 border-b border-[#333] bg-[#252526] px-6 py-3">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <h1 className="text-lg font-semibold text-[#fff]">Network Tool</h1>
          <span className="text-xs text-[#858585]">Ping / diagnostic</span>
        </div>
      </header>

      <main className="mx-auto flex-1 max-w-3xl px-6 py-8">
        <p className="text-sm text-[#858585]">Enter a host or IP to ping. The server will run a diagnostic command.</p>
        <form onSubmit={run} className="mt-4 flex gap-2">
          <input
            type="text"
            value={host}
            onChange={(e) => setHost(e.target.value)}
            placeholder="e.g. 127.0.0.1 or 8.8.8.8"
            className="flex-1 rounded border border-[#3c3c3c] bg-[#3c3c3c] px-3 py-2 text-[#d4d4d4] placeholder:text-[#6e6e6e] focus:border-[#007acc] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded bg-[#0e639c] px-4 py-2 text-sm font-medium text-white hover:bg-[#1177bb] disabled:opacity-60"
          >
            {loading ? "Running…" : "Run"}
          </button>
        </form>
        {output && (
          <div className="mt-6 rounded border border-[#3c3c3c] bg-[#252526] p-4">
            <p className="text-xs text-[#858585]">Output:</p>
            <pre className="mt-2 whitespace-pre-wrap break-all text-sm text-[#d4d4d4]">{output}</pre>
          </div>
        )}
      </main>
    </div>
  );
}
