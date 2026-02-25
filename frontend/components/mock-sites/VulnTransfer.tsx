"use client";

import { useState } from "react";

type GetToken = () => Promise<string | null>;

type Props = { difficulty: string; getToken: GetToken };

export function VulnTransfer({ difficulty, getToken }: Props) {
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("100");
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  const transfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const token = await getToken();
      const res = await fetch("/api/vuln/csrf/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ to, amount: Number(amount), difficulty }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-full h-full w-full flex-col bg-[#f5f5f5] font-sans text-[#333]">
      <header className="shrink-0 border-b border-[#e0e0e0] bg-white shadow-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-bold text-[#333]">Bank Demo</h1>
          <nav className="flex gap-4 text-sm text-[#666]">
            <a href="#" className="hover:text-[#333]">Home</a>
            <a href="#" className="hover:text-[#333]">Support</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex-1 max-w-md px-6 py-8">
        <div className="rounded-lg border border-[#e0e0e0] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[#333]">Transfer</h2>
          <p className="mt-1 text-sm text-[#666]">Send money to another account. No CSRF token required.</p>
          <form onSubmit={transfer} className="mt-4 space-y-4">
            <div>
              <label htmlFor="to" className="block text-sm font-medium text-[#555]">To (account ID)</label>
              <input
                id="to"
                type="text"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="Account ID"
                className="mt-1 w-full rounded border border-[#ddd] bg-white px-3 py-2 text-[#333] focus:border-[#333] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-[#555]">Amount</label>
              <input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1"
                className="mt-1 w-full rounded border border-[#ddd] bg-white px-3 py-2 text-[#333] focus:border-[#333] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded bg-[#333] py-2 text-sm font-medium text-white hover:bg-[#222] disabled:opacity-60"
            >
              {loading ? "Processing…" : "Transfer"}
            </button>
          </form>
          {result && (
            <div className="mt-4 rounded bg-[#f9f9f9] p-3 font-mono text-sm text-[#333]">
              <pre className="whitespace-pre-wrap">{JSON.stringify(result, null, 2)}</pre>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
