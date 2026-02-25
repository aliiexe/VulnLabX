"use client";

import { useState } from "react";

type GetToken = () => Promise<string | null>;

type Props = {
  slug: string;
  difficulty: string;
  getToken: GetToken;
  onSuccess?: () => void;
};

export function ChallengeArea({ slug, difficulty, getToken, onSuccess }: Props) {
  const [output, setOutput] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const baseUrl = "/api/vuln";
  const authHeaders = async () => {
    const token = await getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  switch (slug) {
    case "sql-injection": {
      const [q, setQ] = useState("");
      const search = async () => {
        setLoading(true);
        const res = await fetch(
          `${baseUrl}/sql-injection/search?q=${encodeURIComponent(q)}&difficulty=${encodeURIComponent(difficulty)}`,
          { headers: await authHeaders() }
        );
        const data = await res.json();
        setOutput(JSON.stringify(data.results ?? data, null, 2));
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">Search users (vulnerable to SQL injection):</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="e.g. Alice or ' OR '1'='1"
              className="flex-1 rounded-lg border border-white/10 bg-surface-elevated px-3 py-2 text-text-primary"
            />
            <button type="button" onClick={search} disabled={loading} className="btn-primary">
              Search
            </button>
          </div>
          {output && <pre className="mt-2 overflow-auto rounded bg-black/30 p-4 text-xs text-text-primary">{output}</pre>}
        </div>
      );
    }

    case "xss": {
      const [q, setQ] = useState("");
      const [reflected, setReflected] = useState("");
      const search = async () => {
        setLoading(true);
        const res = await fetch(
          `${baseUrl}/xss/reflect?q=${encodeURIComponent(q)}&difficulty=${encodeURIComponent(difficulty)}`,
          { headers: await authHeaders() }
        );
        const data = await res.json();
        setReflected(data.flagForCallback ?? data.message ?? "");
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">Search (response may contain flag for callback):</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Enter search"
              className="flex-1 rounded-lg border border-white/10 bg-surface-elevated px-3 py-2 text-text-primary"
            />
            <button type="button" onClick={search} disabled={loading} className="btn-primary">
              Search
            </button>
          </div>
          {reflected && (
            <div className="rounded bg-white/5 p-4">
              <p className="text-sm text-text-secondary">Result / callback value:</p>
              <p className="mt-1 font-mono text-text-primary">{reflected}</p>
            </div>
          )}
        </div>
      );
    }

    case "idor": {
      const [id, setId] = useState("1");
      const [userData, setUserData] = useState<Record<string, unknown> | null>(null);
      const fetchUser = async () => {
        setLoading(true);
        const res = await fetch(
          `${baseUrl}/idor/user/${id}?difficulty=${encodeURIComponent(difficulty)}`,
          { headers: await authHeaders() }
        );
        const data = await res.json();
        setUserData(data);
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">View user profile by ID:</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="User ID (e.g. 1 or 42)"
              className="w-32 rounded-lg border border-white/10 bg-surface-elevated px-3 py-2 text-text-primary"
            />
            <button type="button" onClick={fetchUser} disabled={loading} className="btn-primary">
              Load
            </button>
          </div>
          {userData && <pre className="mt-2 overflow-auto rounded bg-black/30 p-4 text-xs text-text-primary">{JSON.stringify(userData, null, 2)}</pre>}
        </div>
      );
    }

    case "path-traversal": {
      const [file, setFile] = useState("readme.txt");
      const [content, setContent] = useState("");
      const download = async () => {
        setLoading(true);
        const res = await fetch(
          `${baseUrl}/path-traversal/download?file=${encodeURIComponent(file)}&difficulty=${encodeURIComponent(difficulty)}`,
          { headers: await authHeaders() }
        );
        const data = await res.json();
        setContent(data.content ?? "");
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">Download file (vulnerable to path traversal):</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={file}
              onChange={(e) => setFile(e.target.value)}
              placeholder="e.g. flag.txt or ../../../flag.txt"
              className="flex-1 rounded-lg border border-white/10 bg-surface-elevated px-3 py-2 text-text-primary"
            />
            <button type="button" onClick={download} disabled={loading} className="btn-primary">
              Download
            </button>
          </div>
          {content && <pre className="mt-2 rounded bg-black/30 p-4 text-xs text-text-primary">{content}</pre>}
        </div>
      );
    }

    case "csrf": {
      const [to, setTo] = useState("");
      const [amount, setAmount] = useState("100");
      const [result, setResult] = useState<Record<string, unknown> | null>(null);
      const transfer = async () => {
        setLoading(true);
        const res = await fetch(`${baseUrl}/csrf/transfer`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(await authHeaders()) },
          body: JSON.stringify({ to, amount: Number(amount), difficulty }),
        });
        const data = await res.json();
        setResult(data);
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">Transfer (no CSRF token):</p>
          <div className="flex flex-col gap-2 max-w-xs">
            <input type="text" value={to} onChange={(e) => setTo(e.target.value)} placeholder="To" className="rounded-lg border border-white/10 bg-surface-elevated px-3 py-2 text-text-primary" />
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="rounded-lg border border-white/10 bg-surface-elevated px-3 py-2 text-text-primary" />
            <button type="button" onClick={transfer} disabled={loading} className="btn-primary">Transfer</button>
          </div>
          {result && <pre className="mt-2 rounded bg-black/30 p-4 text-xs text-text-primary">{JSON.stringify(result, null, 2)}</pre>}
        </div>
      );
    }

    case "ssrf": {
      const [url, setUrl] = useState("http://example.com");
      const [body, setBody] = useState<Record<string, unknown> | null>(null);
      const fetchUrl = async () => {
        setLoading(true);
        const res = await fetch(
          `${baseUrl}/ssrf/fetch?url=${encodeURIComponent(url)}&difficulty=${encodeURIComponent(difficulty)}`,
          { headers: await authHeaders() }
        );
        const data = await res.json();
        setBody(data);
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">Fetch URL (simulated SSRF):</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="e.g. http://169.254.169.254/ or internal"
              className="flex-1 rounded-lg border border-white/10 bg-surface-elevated px-3 py-2 text-text-primary"
            />
            <button type="button" onClick={fetchUrl} disabled={loading} className="btn-primary">Fetch</button>
          </div>
          {body && <pre className="mt-2 rounded bg-black/30 p-4 text-xs text-text-primary">{JSON.stringify(body, null, 2)}</pre>}
        </div>
      );
    }

    case "security-misconfig": {
      const [debug, setDebug] = useState<Record<string, unknown> | null>(null);
      const [backup, setBackup] = useState<Record<string, unknown> | null>(null);
      const loadDebug = async () => {
        const res = await fetch(`${baseUrl}/security-misconfig/debug`);
        setDebug(await res.json());
      };
      const loadBackup = async () => {
        setLoading(true);
        const res = await fetch(
          `${baseUrl}/security-misconfig/backups/backup-2022?difficulty=${encodeURIComponent(difficulty)}`,
          { headers: await authHeaders() }
        );
        setBackup(await res.json());
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">Debug and backup endpoints:</p>
          <div className="flex gap-2">
            <button type="button" onClick={loadDebug} className="btn-primary">Load /debug</button>
            <button type="button" onClick={loadBackup} disabled={loading} className="rounded-lg border border-white/10 bg-surface-elevated px-4 py-2 text-sm text-text-primary">Load /backups/backup-2022</button>
          </div>
          {(debug || backup) && (
            <pre className="mt-2 rounded bg-black/30 p-4 text-xs text-text-primary overflow-auto">
              {JSON.stringify(debug ?? backup, null, 2)}
            </pre>
          )}
        </div>
      );
    }

    case "crypto-failures": {
      const [token, setToken] = useState("");
      const [result, setResult] = useState<Record<string, unknown> | null>(null);
      const [leak, setLeak] = useState<Record<string, unknown> | null>(null);
      const loadLeak = async () => {
        const res = await fetch(
          `${baseUrl}/crypto-failures/leak?difficulty=${encodeURIComponent(difficulty)}`,
          { headers: await authHeaders() }
        );
        setLeak(await res.json());
      };
      const verify = async () => {
        setLoading(true);
        const res = await fetch(`${baseUrl}/crypto-failures/verify-token`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(await authHeaders()) },
          body: JSON.stringify({ token, difficulty }),
        });
        setResult(await res.json());
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">Weak crypto: app stores token as MD5. Find the hash then verify to get flag.</p>
          <div className="flex gap-2">
            <button type="button" onClick={loadLeak} className="btn-primary">Load leak (simulated)</button>
          </div>
          {leak && <pre className="rounded bg-black/30 p-4 text-xs text-text-primary">{JSON.stringify(leak, null, 2)}</pre>}
          <div className="flex gap-2">
            <input type="text" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Token or hash" className="flex-1 rounded-lg border border-white/10 bg-surface-elevated px-3 py-2 text-text-primary" />
            <button type="button" onClick={verify} disabled={loading} className="btn-primary">Verify</button>
          </div>
          {result && <pre className="mt-2 rounded bg-black/30 p-4 text-xs text-text-primary">{JSON.stringify(result, null, 2)}</pre>}
        </div>
      );
    }

    case "error-handling": {
      const [err, setErr] = useState<Record<string, unknown> | null>(null);
      const trigger = async () => {
        setLoading(true);
        const res = await fetch(
          `${baseUrl}/error-handling/trigger-error?difficulty=${encodeURIComponent(difficulty)}`,
          { headers: await authHeaders() }
        );
        setErr(await res.json());
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">Trigger error (may leak flag in response):</p>
          <button type="button" onClick={trigger} disabled={loading} className="btn-primary">Trigger 500</button>
          {err && <pre className="mt-2 rounded bg-black/30 p-4 text-xs text-text-primary">{JSON.stringify(err, null, 2)}</pre>}
        </div>
      );
    }

    case "logging": {
      const [logs, setLogs] = useState<Record<string, unknown> | null>(null);
      const visit = async () => {
        await fetch(
          `${baseUrl}/logging/visit?difficulty=${encodeURIComponent(difficulty)}`,
          { headers: await authHeaders() }
        );
      };
      const loadLogs = async () => {
        setLoading(true);
        const res = await fetch(
          `${baseUrl}/logging/logs?difficulty=${encodeURIComponent(difficulty)}`,
          { headers: await authHeaders() }
        );
        setLogs(await res.json());
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">Visit then view logs:</p>
          <div className="flex gap-2">
            <button type="button" onClick={visit} className="btn-primary">Visit</button>
            <button type="button" onClick={loadLogs} disabled={loading} className="rounded-lg border border-white/10 bg-surface-elevated px-4 py-2 text-sm text-text-primary">View logs</button>
          </div>
          {logs && <pre className="mt-2 rounded bg-black/30 p-4 text-xs text-text-primary">{JSON.stringify(logs, null, 2)}</pre>}
        </div>
      );
    }

    case "command-injection": {
      const [cmd, setCmd] = useState("127.0.0.1");
      const [out, setOut] = useState("");
      const run = async () => {
        setLoading(true);
        const res = await fetch(`${baseUrl}/command-injection/run`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(await authHeaders()) },
          body: JSON.stringify({ cmd, difficulty }),
        });
        const data = await res.json();
        setOut(data.output ?? "");
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">Run command (simulated; inject to get flag):</p>
          <div className="flex gap-2">
            <input type="text" value={cmd} onChange={(e) => setCmd(e.target.value)} placeholder="e.g. ; cat flag" className="flex-1 rounded-lg border border-white/10 bg-surface-elevated px-3 py-2 text-text-primary" />
            <button type="button" onClick={run} disabled={loading} className="btn-primary">Run</button>
          </div>
          {out && <pre className="mt-2 rounded bg-black/30 p-4 text-xs text-text-primary">{out}</pre>}
        </div>
      );
    }

    case "file-upload": {
      const [filename, setFilename] = useState("upload.html");
      const [content, setContent] = useState("<html>test</html>");
      const [uploaded, setUploaded] = useState<{ id?: string } | null>(null);
      const upload = async () => {
        setLoading(true);
        const res = await fetch(`${baseUrl}/file-upload/upload`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(await authHeaders()) },
          body: JSON.stringify({ filename, content, difficulty }),
        });
        setUploaded(await res.json());
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">Upload file (insecure validation):</p>
          <input type="text" value={filename} onChange={(e) => setFilename(e.target.value)} className="block w-full rounded-lg border border-white/10 bg-surface-elevated px-3 py-2 text-text-primary mb-2" placeholder="Filename" />
          <textarea value={content} onChange={(e) => setContent(e.target.value)} className="block w-full rounded-lg border border-white/10 bg-surface-elevated px-3 py-2 text-text-primary font-mono text-sm" rows={4} placeholder="Content" />
          <button type="button" onClick={upload} disabled={loading} className="btn-primary">Upload</button>
          {uploaded?.id && (
            <p className="text-sm text-text-secondary">
              File ID: {uploaded.id}. Open <a href={`/api/vuln/file-upload/file/${uploaded.id}`} target="_blank" rel="noopener noreferrer" className="text-accent">/api/vuln/file-upload/file/{uploaded.id}</a> to view (flag may be in HTML comment).
            </p>
          )}
        </div>
      );
    }

    case "open-redirect": {
      const [url, setUrl] = useState("/");
      const [result, setResult] = useState<Record<string, unknown> | null>(null);
      const redirect = async () => {
        setLoading(true);
        const res = await fetch(
          `${baseUrl}/open-redirect/redirect?url=${encodeURIComponent(url)}&difficulty=${encodeURIComponent(difficulty)}`,
          { headers: await authHeaders() }
        );
        const data = await res.json();
        setResult(data);
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">Redirect to URL (internal callback returns token):</p>
          <div className="flex gap-2">
            <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="e.g. internal or admin/callback" className="flex-1 rounded-lg border border-white/10 bg-surface-elevated px-3 py-2 text-text-primary" />
            <button type="button" onClick={redirect} disabled={loading} className="btn-primary">Go</button>
          </div>
          {result && <pre className="mt-2 rounded bg-black/30 p-4 text-xs text-text-primary">{JSON.stringify(result, null, 2)}</pre>}
        </div>
      );
    }

    case "deserialization": {
      const [payload, setPayload] = useState("{}");
      const [result, setResult] = useState<Record<string, unknown> | null>(null);
      const parse = async () => {
        setLoading(true);
        const res = await fetch(`${baseUrl}/deserialization/parse`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(await authHeaders()) },
          body: JSON.stringify({ payload, difficulty }),
        });
        setResult(await res.json());
        setLoading(false);
      };
      return (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-text-secondary">Parse payload (malicious payload may reveal flag):</p>
          <textarea value={payload} onChange={(e) => setPayload(e.target.value)} className="block w-full rounded-lg border border-white/10 bg-surface-elevated px-3 py-2 text-text-primary font-mono text-sm" rows={3} placeholder='e.g. {"__proto__":"flag"}' />
          <button type="button" onClick={parse} disabled={loading} className="btn-primary">Parse</button>
          {result && <pre className="mt-2 rounded bg-black/30 p-4 text-xs text-text-primary">{JSON.stringify(result, null, 2)}</pre>}
        </div>
      );
    }

    default:
      return (
        <div className="mt-4">
          <p className="text-sm text-text-secondary">Challenge UI for &quot;{slug}&quot; — use API at /api/vuln/{slug}/...</p>
        </div>
      );
  }
}
