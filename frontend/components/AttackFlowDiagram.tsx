"use client";

import { motion } from "framer-motion";

/** Step labels for the "How the attack works" flow; one array per academy slug. */
const ATTACK_FLOWS: Record<string, string[]> = {
  "sql-injection": [
    "User enters input",
    "Input concatenated into SQL",
    "Malicious payload breaks query",
    "DB runs modified query",
    "Sensitive data returned",
  ],
  xss: [
    "Attacker sends script in input",
    "App reflects input in HTML",
    "Page renders without encoding",
    "Browser runs injected script",
    "Cookie / data stolen",
  ],
  idor: [
    "User requests resource by ID",
    "App uses ID from URL/request",
    "Attacker changes ID",
    "App returns other user's data",
    "Flag or PII exposed",
  ],
  "path-traversal": [
    "User requests file by name",
    "App builds path from input",
    "Attacker uses ../ in path",
    "App reads outside intended dir",
    "Flag file contents returned",
  ],
  csrf: [
    "Victim logged into site",
    "Attacker crafts request URL",
    "Victim visits link / page",
    "Browser sends request with cookies",
    "Server performs action (e.g. transfer)",
  ],
  ssrf: [
    "App takes URL from user",
    "Server fetches that URL",
    "Attacker supplies internal URL",
    "Server accesses internal service",
    "Internal data returned to attacker",
  ],
  "security-misconfig": [
    "App has debug/backup routes",
    "Routes not restricted",
    "Attacker enumerates paths",
    "Sensitive endpoint responds",
    "Config or flag exposed",
  ],
  "crypto-failures": [
    "App verifies token (e.g. hash)",
    "Weak algorithm (e.g. MD5)",
    "Attacker computes or collides hash",
    "Server accepts forged token",
    "Flag or secret revealed",
  ],
  "error-handling": [
    "App triggers an error",
    "Error handler leaks details",
    "Stack trace or message returned",
    "Attacker sees internal data",
    "Flag in response body",
  ],
  logging: [
    "App logs request data",
    "Sensitive value in header/URL",
    "Logs stored or exposed",
    "Attacker accesses log viewer",
    "Flag read from logs",
  ],
  "command-injection": [
    "User input used in command",
    "App concatenates into shell",
    "Attacker adds ; or | payload",
    "Shell runs extra command",
    "Command output (flag) returned",
  ],
  "file-upload": [
    "User uploads file",
    "Server stores or executes it",
    "Attacker uploads malicious file",
    "Server serves or runs it",
    "Flag or execution result exposed",
  ],
  "open-redirect": [
    "App redirects via URL param",
    "Attacker supplies redirect URL",
    "App allows internal targets",
    "Redirect to internal callback",
    "Callback returns flag/token",
  ],
  deserialization: [
    "App deserializes user input",
    "Attacker sends crafted payload",
    "Deserializer runs attacker logic",
    "Code path exposes secret",
    "Flag returned in response",
  ],
};

type Props = { slug: string };

export function AttackFlowDiagram({ slug }: Props) {
  const steps = ATTACK_FLOWS[slug];
  if (!steps || steps.length === 0) return null;

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-20px" }}
      variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
      className="my-8 overflow-hidden rounded-xl border border-white/10 bg-surface-elevated/80 p-6"
    >
      <p className="mb-4 text-sm font-medium text-text-primary">How the attack works</p>
      <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
        {steps.map((label, i) => (
          <motion.div
            key={i}
            variants={{
              hidden: { opacity: 0, x: -12 },
              visible: { opacity: 1, x: 0 },
            }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex items-center gap-3"
          >
            <span
              className="flex h-8 min-w-[2rem] shrink-0 items-center justify-center rounded-lg border border-accent/40 bg-accent/10 text-xs font-medium text-accent"
              aria-hidden
            >
              {i + 1}
            </span>
            <span className="text-sm text-text-secondary">{label}</span>
            {i < steps.length - 1 && (
              <span className="shrink-0 text-text-secondary/50 sm:ml-0" aria-hidden>
                <span className="hidden sm:inline">→</span>
                <span className="sm:hidden">↓</span>
              </span>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
