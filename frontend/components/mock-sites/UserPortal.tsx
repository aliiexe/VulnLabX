"use client";

import { useState, useEffect } from "react";

type GetToken = () => Promise<string | null>;

type Props = { difficulty: string; getToken: GetToken };

const SAMPLE_IDS = ["1", "2", "3", "42"];

export function UserPortal({ difficulty, getToken }: Props) {
  const [selectedId, setSelectedId] = useState("1");
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  const loadProfile = async (id: string) => {
    setSelectedId(id);
    setLoading(true);
    setProfile(null);
    try {
      const token = await getToken();
      const res = await fetch(
        `/api/vuln/idor/user/${id}?difficulty=${encodeURIComponent(difficulty)}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      const data = await res.json();
      setProfile(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile("1");
  }, []);

  return (
    <div className="flex min-h-full h-full w-full flex-col bg-[#f0f2f5] font-sans text-[#1c1e21]">
      <header className="shrink-0 border-b border-[#dddfe2] bg-white shadow-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-bold text-[#1c1e21]">User Portal</h1>
          <nav className="flex gap-4 text-sm text-[#65676b]">
            <a href="#" className="hover:text-[#1c1e21]">Home</a>
            <a href="#" className="hover:text-[#1c1e21]">Help</a>
          </nav>
        </div>
      </header>

      <div className="mx-auto flex flex-1 max-w-4xl gap-6 px-6 py-8">
        <aside className="w-56 shrink-0 rounded-lg border border-[#dddfe2] bg-white p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-[#65676b]">Users</h2>
          <ul className="mt-3 space-y-1">
            {SAMPLE_IDS.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => loadProfile(id)}
                  className={`w-full rounded px-3 py-2 text-left text-sm ${
                    selectedId === id
                      ? "bg-[#e7f3ff] font-medium text-[#1877f2]"
                      : "text-[#1c1e21] hover:bg-[#f0f2f5]"
                  }`}
                >
                  User #{id}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-[#65676b]">
            Select a user to view their profile. You can also try other IDs in the URL or a custom loader.
          </p>
        </aside>

        <main className="min-w-0 flex-1 rounded-lg border border-[#dddfe2] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[#1c1e21]">Profile</h2>
          {loading ? (
            <p className="mt-4 text-[#65676b]">Loading…</p>
          ) : profile ? (
            <div className="mt-4 font-mono text-sm">
              <pre className="whitespace-pre-wrap break-all rounded bg-[#f0f2f5] p-4 text-[#1c1e21]">
                {JSON.stringify(profile, null, 2)}
              </pre>
            </div>
          ) : (
            <p className="mt-4 text-[#65676b]">Select a user from the list to load their profile.</p>
          )}
        </main>
      </div>
    </div>
  );
}
