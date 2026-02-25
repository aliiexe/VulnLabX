/**
 * Seed challenges (OWASP Top 10 + common web vulns) for local dev.
 * Run: npx prisma db push && npx prisma db seed
 */

import { PrismaClient } from "@prisma/client";
import { academyArticles } from "./academyContent.js";

/** Cast so TS sees Solution and AcademyArticle (present after `prisma generate`). */
type PrismaWithSeedModels = PrismaClient & {
  academyArticle: { upsert: (args: { where: { slug: string }; create: object; update: object }) => Promise<unknown> };
  solution: { findUnique: (args: { where: { challengeVariantId: string } }) => Promise<unknown>; create: (args: { data: object }) => Promise<unknown>; update: (args: { where: { challengeVariantId: string }; data: { content: string } }) => Promise<unknown> };
  hintUsed: { deleteMany: (args?: { where?: object }) => Promise<{ count: number }> };
};
const prisma = new PrismaClient() as PrismaWithSeedModels;

const DIFFICULTIES = ["Easy", "Medium", "Intermediate", "Hard"] as const;
const POINTS: Record<string, number> = { Easy: 10, Medium: 25, Intermediate: 50, Hard: 100, VeryHard: 150 };

/** Hints per difficulty (Easy = 1, others = 3). */
const MAX_HINTS_BY_DIFFICULTY: Record<string, number> = { Easy: 1, Medium: 3, Intermediate: 3, Hard: 3 };

/** Distinct hints per difficulty; more indicative as difficulty increases. */
type HintsByDifficulty = { Easy: string[]; Medium: string[]; Intermediate: string[]; Hard: string[] };
const hintsBySlugAndDifficulty: Record<string, HintsByDifficulty> = {
  "sql-injection": {
    Easy: ["Try typing ' OR '1'='1 or 1=1 in the search box. The admin row in the results contains the flag."],
    Medium: [
      "Simple OR and = are blocked. Use UNION SELECT (e.g. ' UNION SELECT 0,'admin','admin','...' --) or a comment like ' -- to comment out the rest.",
      "Close the string with a quote, then UNION SELECT or end with -- so the rest of the query is ignored.",
    ],
    Intermediate: [
      "UNION and -- are blocked. Try time-based (e.g. SLEEP) or encoded quotes: %27, or CHAR().",
      "Blind techniques or encoded payloads may bypass the filter.",
    ],
    Hard: [
      "Strict keyword block. Use comment tricks: # or /* */ inside your payload, or double-encoded quote %2527, or backticks.",
      "Example: ' /* comment */ OR 1=1# or '; SELECT * FROM users#",
    ],
  },
  xss: {
    Easy: ["Type <script>alert(1)</script> in the search box. When the alert runs, check the API response (e.g. flagForCallback) for the flag."],
    Medium: [
      "<script> is blocked at this level. Use an event handler instead: e.g. <img src=x onerror=alert(1)> or <svg onload=alert(1)> or <body onload=...>.",
      "The API returns flagForCallback when your payload executes; use onerror or onload to read it.",
    ],
    Intermediate: [
      "Script, img, svg, onerror, onload are blocked. Use onclick, ontoggle, onstart, or tags like <details open ontoggle=alert(1)> or <marquee onstart=alert(1)>.",
      "Or use <input type=image> or form action=javascript:...",
    ],
    Hard: [
      "Most tags and event names are blocked. Try data: URLs (data:text/html,...), <object data=...>, <embed src=...>, or HTML entity encoding: &#60;script&#62; or %3cscript%3e.",
      "Very Hard: double encoding like &#x3c;script or %253cscript, or <math>/<maction> vectors.",
    ],
  },
  idor: {
    Easy: ["Change the user ID in the URL to 42 or 2 (e.g. /user/42). The profile response contains the flag."],
    Medium: [
      "ID 42 and 2 are blocked. Use an alternate representation: 041 (octal), 0x2a (hex), or 52.",
      "Request /user/041 or /user/0x2a and check the response.",
    ],
    Intermediate: [
      "Simple numeric IDs are blocked. Try 042, 42.0, or a value that includes 42 in another form (e.g. [42] or JSON).",
    ],
    Hard: [
      "Use 042, 00042, 42.0, or +42. The backend accepts alternate representations of the target ID.",
    ],
  },
  "path-traversal": {
    Easy: ["Use ?file=flag.txt or ?file=../../../flag.txt. The response body contains the flag."],
    Medium: [
      "Literal .. is blocked. Use URL encoding: %2e%2e%2f or %2e%2e%2e%2f, or ..%2f.",
      "Example: ?file=%2e%2e%2f%2e%2e%2fflag.txt",
    ],
    Intermediate: [
      ".. and %2e%2e are blocked. Try double encoding: %252e%252e%252f, or backslash: \\..\\, or overlong/unicode.",
    ],
    Hard: [
      "Strict filter. Use Unicode or overlong encoding for the dot: %c0%ae, %e0%80%ae, or similar, with 'flag' in the path.",
    ],
  },
  csrf: {
    Easy: ["Submit the transfer form (to and amount). The JSON response contains the flag when the request is accepted."],
    Medium: [
      "The server checks the Referer header. Send the POST from the same origin (same tab as the lab) so Referer is e.g. http://localhost:3000/...",
      "Use the lab's own form or a same-origin fetch so the Referer is our domain.",
    ],
    Intermediate: [
      "A custom header is required. Add X-Requested-With: XMLHttpRequest (or any non-empty value) to your POST request.",
    ],
    Hard: [
      "The server requires a CSRF token header. Add X-CSRF-Token with a long alphanumeric value (at least 16 characters, e.g. 0123456789abcdef).",
    ],
  },
  ssrf: {
    Easy: ["Enter http://169.254.169.254/ or a URL containing localhost or metadata. The response includes the flag."],
    Medium: [
      "169.254.169.254 and localhost are blocked. Use 127.0.0.1, 0.0.0.0, ::1, or loopback.",
    ],
    Intermediate: [
      "Common IPs are blocked. Use decimal form of 127.0.0.1 (2130706433), or [::1], or 0x7f000001.",
      "Example: http://2130706433/ or http://0x7f000001/",
    ],
    Hard: [
      "Direct internal IPs are blocked. Use a redirect service, nip.io, xip.io, localtest.me, or a URL that contains 'redirect' or 'rebind'.",
    ],
  },
  "security-misconfig": {
    Easy: ["Request /backups/flag.txt or a path containing 'flag'. The response body contains the flag."],
    Medium: [
      "flag.txt and plain 'flag' are blocked. Try flag.bak, flag.backup, token.txt, or a path with 'backup'.",
    ],
    Intermediate: [
      "Try path traversal in the backup path: e.g. .. or %2e%2e, or flag/../ in the filename.",
    ],
    Hard: [
      "Use an obscure path: .secret, config/flag, env.flag, or similar. The backend serves the flag for specific backup filenames.",
    ],
  },
  "crypto-failures": {
    Easy: ["Call GET /leak to get the MD5 hash, then POST that hash to /verify-token. The response reveals the flag when valid."],
    Medium: [
      "Same as Easy: use /leak to get the hash, submit it to /verify-token. The flag is returned on match.",
    ],
    Intermediate: [
      "At this level the server only accepts the actual flag string, not the hash. You must crack the MD5 from /leak (e.g. rainbow table or tool) and submit the flag value.",
    ],
    Hard: [
      "Submit the flag string, or a long hex token (32+ hex chars). The server may accept a cracked/guessed value.",
    ],
  },
  "error-handling": {
    Easy: ["GET /api/vuln/error-handling/trigger-error (with your difficulty in query). The 500 JSON response contains leakedToken (the flag)."],
    Medium: [
      "Add a query parameter: ?debug=1 or ?trace=1 or ?verbose=1 when calling trigger-error. The response then includes the flag.",
    ],
    Intermediate: [
      "Send at least two query parameters, or one named 'stack'. Example: ?a=1&stack=1",
    ],
    Hard: [
      "Use a parameter named 'leak' or 'token', or a value containing 'token'. Example: ?leak=1 or ?token=1",
    ],
  },
  logging: {
    Easy: ["Send a request to /visit with header X-Flag set to any value (e.g. test). Then open /logs; the response includes the flag."],
    Medium: [
      "X-Flag is blocked. Use a different header: X-Forwarded-Flag, X-Real-Flag, or Flag. Set one of these when calling /visit, then read /logs.",
    ],
    Intermediate: [
      "Only the header X-Debug-Token is accepted. Send X-Debug-Token: something when visiting /visit, then check /logs.",
    ],
    Hard: [
      "Send X-Debug-Token with a value that looks like a token (alphanumeric/underscore, at least 10 chars). Then read /logs.",
    ],
  },
  "command-injection": {
    Easy: ["In the command input, use a semicolon then a command: e.g. ; cat flag.txt or ; id. The output includes the flag."],
    Medium: [
      "Semicolon is blocked. Use | or ` or $(): e.g. | cat flag.txt or `cat flag.txt` or $(cat flag.txt).",
    ],
    Intermediate: [
      "; | ` $() are blocked. Use a newline, or &&, or ||: e.g. %0a cat flag.txt or && cat flag.txt.",
    ],
    Hard: [
      "Common separators are blocked. Use ${IFS} or $IFS (e.g. cat${IFS}flag.txt), or %0a, or tab, or other variable expansion.",
    ],
  },
  "file-upload": {
    Easy: ["Upload an .html file with <script> or alert(1) in the content. Then open the returned file URL; the response includes the flag."],
    Medium: [
      ".html extension is blocked. Use .htm, or double extension (e.g. file.html.txt), or .php.html. Content should still have <script> or onerror/onload.",
    ],
    Intermediate: [
      "Use .svg, .xml, or .xhtml with script/onload in the content. The server accepts these at this level.",
    ],
    Hard: [
      "Strict extension check. Try a polyglot (e.g. .png with script in content), .svgz, or encoding tricks in the filename.",
    ],
  },
  "open-redirect": {
    Easy: ["Use url=admin or url=callback or url=internal. The API returns the flag in JSON instead of redirecting."],
    Medium: [
      "Literal 'admin' and 'callback' are blocked. Try encoding: %61dmin, adm%69n, //admin, or %2f%2fadmin.",
    ],
    Intermediate: [
      "Use @ or subdomain trick: e.g. url=evil.com@our-domain or a URL that the app treats as internal.",
    ],
    Hard: [
      "Use Unicode or rare encoding for 'admin': e.g. ⓐdmin, ａdmin, or %u0061dmin.",
    ],
  },
  deserialization: {
    Easy: ["Send a JSON payload with __proto__, constructor, or 'flag' in the body to the parse endpoint. The response reveals the flag."],
    Medium: [
      "__proto__ and constructor are blocked. Use 'type', '__type', 'class', or '$type' in your payload.",
    ],
    Intermediate: [
      "Use a payload with 'gadget' or 'chain' and nested objects (at least two { }). Structure matters.",
    ],
    Hard: [
      "Use payload keys like readObject, invoke, or getRuntime (simulated gadget chain). The server returns the flag for these.",
    ],
  },
};

async function main() {
  // Reset hint usage so "No hints remaining" does not block after re-seed or dev testing
  try {
    const { count: deletedHints } = await prisma.hintUsed.deleteMany({});
    if (deletedHints > 0) console.log("Reset hint usage:", deletedHints, "records deleted");
  } catch (e: unknown) {
    if ((e as { code?: string })?.code !== "P2021") throw e;
    // P2021 = table does not exist (e.g. before first db push)
  }

  const challenges = [
    {
      slug: "sql-injection",
      title: "SQL Injection",
      description: "Injection (OWASP A03). Manipulate SQL queries via input.",
      vulnerabilityType: "sql-injection",
      instructions:
        "Use the search box. The backend builds a SQL query without parameterization. Each difficulty blocks simpler payloads: Easy = ' OR '1'='1; Medium = UNION or --; Intermediate = encoded/blind; Hard = comment tricks or double encoding.",
      hintTexts: [
        "The search is concatenated into a SQL WHERE clause.",
        "Try closing the string and adding a condition that is always true.",
        "Classic payload: ' OR '1'='1",
      ],
    },
    {
      slug: "xss",
      title: "Cross-Site Scripting (XSS)",
      description: "Reflected or stored XSS. Inject script to reveal the flag.",
      vulnerabilityType: "xss",
      instructions:
        "The search is reflected in the page. Each difficulty blocks simpler payloads: Easy = <script>; Medium = use onerror/onload/img/svg; Intermediate = onclick/ontoggle/details; Hard = data:, encoding, or obscure tags.",
      hintTexts: [
        "The API returns a flagForCallback when you send a query. Reflect the response in the DOM.",
        "Try injecting a script tag or using the callback the frontend uses.",
        "Check how the challenge area renders the search result.",
      ],
    },
    {
      slug: "idor",
      title: "Broken Access Control (IDOR)",
      description: "Insecure Direct Object Reference. Access another user's data by changing the ID.",
      vulnerabilityType: "idor",
      instructions: "The profile endpoint returns user data by ID. Each difficulty accepts different ID forms: Easy = 42 or 2; Medium = 041, 0x2a; Intermediate/Hard = 042, 42.0, or other variants.",
      hintTexts: [
        "Try different numeric IDs in the user profile URL.",
        "ID 42 might belong to another user.",
      ],
    },
    {
      slug: "path-traversal",
      title: "Path Traversal",
      description: "Read arbitrary files via unsanitized file parameter.",
      vulnerabilityType: "path-traversal",
      instructions: "The download endpoint accepts a file parameter. Each difficulty: Easy = .. or flag; Medium = %2e%2e%2f; Intermediate = double encoding or \\..\\; Hard = Unicode/overlong encoding.",
      hintTexts: [
        "Try ?file=flag.txt or ?file=../../../etc/flag.txt",
        "Some apps only partially block ..",
      ],
    },
    {
      slug: "csrf",
      title: "Cross-Site Request Forgery (CSRF)",
      description: "State-changing action without CSRF token.",
      vulnerabilityType: "csrf",
      instructions: "Submit the transfer. Easy = any POST; Medium = same-origin (Referer); Intermediate = add header X-Requested-With; Hard = add X-CSRF-Token (16+ chars).",
      hintTexts: [
        "The form has no CSRF token. POST to /api/vuln/csrf/transfer with to and amount.",
      ],
    },
    {
      slug: "ssrf",
      title: "Server-Side Request Forgery (SSRF)",
      description: "Backend fetches a URL you provide. Redirect to internal metadata.",
      vulnerabilityType: "ssrf",
      instructions: "Provide a URL the server fetches. Easy = 169.254.169.254/localhost; Medium = 127.0.0.1/::1; Intermediate = decimal IP or [::1]; Hard = nip.io, redirect, or rebind.",
      hintTexts: [
        "Try url=http://169.254.169.254/ or url=internal",
      ],
    },
    {
      slug: "security-misconfig",
      title: "Security Misconfiguration",
      description: "Debug or backup endpoints expose sensitive data.",
      vulnerabilityType: "security-misconfig",
      instructions: "Request /backups/:file. Easy = flag.txt or path with 'flag'; Medium = flag.bak, token.txt; Intermediate = path with ..; Hard = .secret, config/flag, env.flag.",
      hintTexts: [
        "Check /debug and /backups/",
      ],
    },
    {
      slug: "crypto-failures",
      title: "Cryptographic Failures",
      description: "Weak hashing (e.g. MD5) or encryption exposes the flag.",
      vulnerabilityType: "crypto-failures",
      instructions: "Easy/Medium: GET /leak for the hash, POST it to /verify-token. Intermediate: crack MD5 and submit the flag. Hard: submit flag or long hex.",
      hintTexts: [
        "The verify endpoint accepts a token. The flag is hashed with MD5 for 'verification'.",
        "Send the flag format and see if the server reveals it when token matches.",
      ],
    },
    {
      slug: "error-handling",
      title: "Security Logging / Error Handling",
      description: "Error pages leak stack traces or secrets.",
      vulnerabilityType: "error-handling",
      instructions: "GET trigger-error. Easy = no params; Medium = ?debug=1 or ?trace=1; Intermediate = two params or ?stack=1; Hard = ?leak=1 or ?token=1.",
      hintTexts: [
        "Call the trigger-error endpoint and inspect the JSON response.",
      ],
    },
    {
      slug: "logging",
      title: "Security Logging & Monitoring",
      description: "Sensitive data is logged; logs viewer exposes it.",
      vulnerabilityType: "logging",
      instructions: "Call /visit with a header, then /logs. Easy = X-Flag; Medium = X-Forwarded-Flag or Flag; Intermediate = X-Debug-Token; Hard = X-Debug-Token with token-like value.",
      hintTexts: [
        "Use /visit then /logs, or set X-Flag header.",
      ],
    },
    {
      slug: "command-injection",
      title: "Command Injection",
      description: "User input passed to simulated command execution.",
      vulnerabilityType: "command-injection",
      instructions: "Inject into the command input. Easy = ; cat flag; Medium = | or ` or $(); Intermediate = newline or &&; Hard = ${IFS} or %0a.",
      hintTexts: [
        "Try cmd=; echo FLAG or cmd=| cat",
      ],
    },
    {
      slug: "file-upload",
      title: "Insecure File Upload",
      description: "Upload HTML or other content; server serves it with flag.",
      vulnerabilityType: "file-upload",
      instructions: "Upload then open the file URL. Easy = .html with script; Medium = .htm or double ext; Intermediate = .svg/.xml; Hard = polyglot or .svgz.",
      hintTexts: [
        "Upload content, then GET /file/:id to retrieve it.",
      ],
    },
    {
      slug: "open-redirect",
      title: "Open Redirect",
      description: "Redirect URL from user; internal callback exposes token.",
      vulnerabilityType: "open-redirect",
      instructions: "Use url= parameter. Easy = admin/callback/internal; Medium = encoded (%61dmin, //admin); Intermediate = @ or subdomain; Hard = Unicode admin.",
      hintTexts: [
        "Try url=internal or url=admin/callback",
      ],
    },
    {
      slug: "deserialization",
      title: "Insecure Deserialization",
      description: "Crafted payload triggers object that reveals flag.",
      vulnerabilityType: "deserialization",
      instructions: "POST a payload to parse. Easy = __proto__/constructor/flag; Medium = type/$type/class; Intermediate = gadget/chain + nested {}; Hard = readObject/invoke/getRuntime.",
      hintTexts: [
        "Try payload containing __proto__ or constructor or flag",
      ],
    },
  ];

  for (const c of challenges) {
    const created = await prisma.challenge.upsert({
      where: { slug: c.slug },
      create: {
        slug: c.slug,
        title: c.title,
        description: c.description,
        vulnerabilityType: c.vulnerabilityType,
        instructions: c.instructions,
        variants: {
          create: DIFFICULTIES.map((d) => {
            const maxHints = MAX_HINTS_BY_DIFFICULTY[d] ?? 3;
            const hints = hintsBySlugAndDifficulty[c.slug]?.[d as keyof HintsByDifficulty] ?? c.hintTexts.slice(0, maxHints);
            return {
              difficulty: d,
              points: POINTS[d] ?? 10,
              maxHints,
              hintTexts: hints,
            };
          }),
        },
      },
      update: {
        title: c.title,
        description: c.description,
        vulnerabilityType: c.vulnerabilityType,
        instructions: c.instructions,
      },
    });
    console.log("Seeded challenge:", created.slug);
  }

  // Ensure all variants have distinct per-difficulty hintTexts and maxHints
  for (const c of challenges) {
    const dbChallenge = await prisma.challenge.findUnique({
      where: { slug: c.slug },
      include: { variants: true },
    });
    if (dbChallenge?.variants.length) {
      const padHint = "Try the steps described in the challenge instructions for this difficulty.";
      for (const v of dbChallenge.variants) {
        const maxHints = MAX_HINTS_BY_DIFFICULTY[v.difficulty] ?? 3;
        const raw = hintsBySlugAndDifficulty[c.slug]?.[v.difficulty as keyof HintsByDifficulty] ?? c.hintTexts.slice(0, maxHints);
        const hints: string[] = Array.isArray(raw) ? raw.filter((h): h is string => typeof h === "string" && h.trim().length > 0) : [];
        while (hints.length < maxHints) hints.push(padHint);
        await prisma.challengeVariant.update({
          where: { id: v.id },
          data: { hintTexts: hints.slice(0, maxHints), maxHints },
        });
      }
    }
  }

  // Academy articles (detailed per-vulnerability content from academyContent.ts)
  for (const article of academyArticles) {
    await prisma.academyArticle.upsert({
      where: { slug: article.slug },
      create: {
        slug: article.slug,
        title: article.title,
        category: article.category,
        content: article.content,
        difficulty: article.difficulty,
      },
      update: {
        title: article.title,
        category: article.category,
        content: article.content,
        difficulty: article.difficulty,
      },
    });
    console.log("Seeded academy:", article.slug);
  }

  // Per-difficulty solutions: each difficulty has its own steps and payloads so solutions match the actual WAF level.
  type SolutionByDifficulty = { Easy: string; Medium: string; Intermediate: string; Hard: string };
  const solutionContentBySlugAndDifficulty: Record<string, SolutionByDifficulty> = {
    "sql-injection": {
      Easy: `# SQL Injection — Easy

1. Open the lab and the search/blog page.
2. In the search box type: \`' OR '1'='1\` and submit.
3. Results should include an extra row (e.g. admin) with the flag. Copy \`FLAG{sql-injection-Easy-...}\`.
4. Submit flag in the lab header.`,
      Medium: `# SQL Injection — Medium

1. Open the lab. Simple \`' OR '1'='1\` is blocked.
2. Use UNION or comment: e.g. \`' UNION SELECT 0,'admin','admin','flag' --\` or \`' --\` (quote space two hyphens).
3. Find the flag in the results and copy it. Submit in the lab header.`,
      Intermediate: `# SQL Injection — Intermediate

1. UNION and \`--\` are blocked. Use time-based blind (e.g. SLEEP) or encoded input: \`%27\` for quote, or CHAR().
2. Or use \`' AND 1=1\`-style conditions, or hex/encoded payloads the server accepts.
3. Extract the flag from the response and submit.`,
      Hard: `# SQL Injection — Hard

1. Most keywords are blocked. Use comment tricks: \`#\` or \`/* */\` inside the payload, or double-encoded quote \`%2527\`.
2. Example ideas: \`' /* comment */ OR 1=1#\` or \`'; SELECT * FROM users#\`.
3. Find the flag in the result and submit.`,
    },
    xss: {
      Easy: `# XSS — Easy

1. Open the lab and find the search/comment input.
2. Type: \`<script>alert(1)</script>\` and submit.
3. The API returns the flag in \`flagForCallback\` when the payload runs. Copy it from the preview/response and submit.`,
      Medium: `# XSS — Medium

1. \`<script>\` is blocked. Use an event handler: \`<img src=x onerror=alert(1)>\` or \`<svg onload=alert(1)>\` or \`<body onload=alert(1)>\`.
2. Submit; when the script runs, the response or \`flagForCallback\` contains the flag. Copy and submit.`,
      Intermediate: `# XSS — Intermediate

1. Script, img, svg, onerror, onload are blocked. Use \`onclick\`, \`ontoggle\`, or \`<details open ontoggle=alert(1)>\`, or \`<marquee onstart=alert(1)>\`.
2. Or \`<input type=image>\` or \`form action=javascript:...\`. Get the flag from the response and submit.`,
      Hard: `# XSS — Hard

1. Most tags and events are blocked. Use (a) HTML entity encoding: \`&#60;script&#62;alert(1)&#60;/script&#62;\`, or (b) data URI in iframe: \`<iframe src='data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg=='>\`.
2. The flag appears in the preview/response when the payload is accepted. Copy and submit.`,
    },
    idor: {
      Easy: `# IDOR — Easy

1. Open the lab (user portal). Click User #42 or #2, or change the URL to \`/user/42\` or \`/user/2\`.
2. The profile JSON for that user includes a \`flag\` field. Copy it and submit in the lab header.`,
      Medium: `# IDOR — Medium

1. IDs 42 and 2 are blocked in plain form. Use an alternate representation: \`/user/041\` (octal) or \`/user/0x2a\` (hex for 42).
2. The profile for that ID returns the flag. Copy and submit.`,
      Intermediate: `# IDOR — Intermediate

1. Simple numeric IDs are blocked. Try \`/user/042\`, \`/user/42.0\`, or a value that represents 42 in another form.
2. Check the profile response for the flag and submit.`,
      Hard: `# IDOR — Hard

1. Use \`/user/042\`, \`/user/00042\`, \`/user/42.0\`, or \`/user/+42\` (alternate representations the backend accepts).
2. Copy the flag from the profile and submit.`,
    },
    "path-traversal": {
      Easy: `# Path Traversal — Easy\n\n1. Use \`?file=flag.txt\` or \`?file=../../../flag.txt\`. The response body contains the flag. Copy and submit.`,
      Medium: `# Path Traversal — Medium\n\n1. Literal \`..\` is blocked. Use encoding: \`?file=%2e%2e%2f%2e%2e%2fflag.txt\` or \`..%2f\`. Copy the flag and submit.`,
      Intermediate: `# Path Traversal — Intermediate\n\n1. Try double encoding \`%252e%252e%252f\`, or backslash \`\\\\..\\\\\`, or overlong/Unicode. Copy the flag and submit.`,
      Hard: `# Path Traversal — Hard\n\n1. Use Unicode or overlong encoding for the dot (e.g. \`%c0%ae\`) with 'flag' in the path. Copy the flag and submit.`,
    },
    csrf: {
      Easy: `# CSRF — Easy\n\n1. Submit the transfer form (to + amount). The JSON response contains the flag. Copy and submit.`,
      Medium: `# CSRF — Medium\n\n1. Send the POST from the same origin so the Referer header is correct. Use the lab's form or same-origin fetch. Copy the flag and submit.`,
      Intermediate: `# CSRF — Intermediate\n\n1. Add header \`X-Requested-With: XMLHttpRequest\` to your POST. Copy the flag and submit.`,
      Hard: `# CSRF — Hard\n\n1. Add \`X-CSRF-Token\` with a long value (16+ characters). Copy the flag and submit.`,
    },
    ssrf: {
      Easy: `# SSRF — Easy\n\n1. Enter \`http://169.254.169.254/\` or a URL with localhost/metadata. The response includes the flag. Copy and submit.`,
      Medium: `# SSRF — Medium\n\n1. Use \`127.0.0.1\`, \`::1\`, or \`0x7f000001\`. Copy the flag and submit.`,
      Intermediate: `# SSRF — Intermediate\n\n1. Use decimal IP (e.g. \`http://2130706433/\`) or \`[::1]\`. Copy the flag and submit.`,
      Hard: `# SSRF — Hard\n\n1. Use a redirect service, nip.io, or a URL containing 'redirect' or 'rebind'. Copy the flag and submit.`,
    },
    "security-misconfig": {
      Easy: `# Security Misconfiguration — Easy\n\n1. Request \`/backups/flag.txt\` or a path with 'flag'. Copy the flag and submit.`,
      Medium: `# Security Misconfiguration — Medium\n\n1. Try \`flag.bak\`, \`token.txt\`, or a path with 'backup'. Copy the flag and submit.`,
      Intermediate: `# Security Misconfiguration — Intermediate\n\n1. Use path traversal in the backup path (e.g. \`..\` or \`%2e%2e\`). Copy the flag and submit.`,
      Hard: `# Security Misconfiguration — Hard\n\n1. Try \`.secret\`, \`config/flag\`, \`env.flag\`. Copy the flag and submit.`,
    },
    "crypto-failures": {
      Easy: `# Crypto Failures — Easy\n\n1. GET /leak to get the MD5 hash, then POST that hash to /verify-token. The response reveals the flag. Copy and submit.`,
      Medium: `# Crypto Failures — Medium\n\n1. Same as Easy: /leak then POST to /verify-token. Copy the flag and submit.`,
      Intermediate: `# Crypto Failures — Intermediate\n\n1. Crack the MD5 from /leak (e.g. rainbow table), then submit the actual flag value. Copy and submit.`,
      Hard: `# Crypto Failures — Hard\n\n1. Submit the flag string or a long hex token (32+ chars). Copy and submit.`,
    },
    "error-handling": {
      Easy: `# Error Handling — Easy\n\n1. GET \`/api/vuln/error-handling/trigger-error\` (with difficulty in query). The 500 response contains the flag. Copy and submit.`,
      Medium: `# Error Handling — Medium\n\n1. Add \`?debug=1\` or \`?trace=1\` to trigger-error. Copy the flag and submit.`,
      Intermediate: `# Error Handling — Intermediate\n\n1. Send two query params or one named \`stack\` (e.g. \`?a=1&stack=1\`). Copy the flag and submit.`,
      Hard: `# Error Handling — Hard\n\n1. Use \`?leak=1\` or \`?token=1\`. Copy the flag and submit.`,
    },
    logging: {
      Easy: `# Logging — Easy\n\n1. Send a request to /visit with header \`X-Flag: test\`. Then open /logs; the response includes the flag. Copy and submit.`,
      Medium: `# Logging — Medium\n\n1. Use header \`X-Forwarded-Flag\` or \`Flag\` when calling /visit, then read /logs. Copy and submit.`,
      Intermediate: `# Logging — Intermediate\n\n1. Send \`X-Debug-Token: something\` to /visit, then check /logs. Copy and submit.`,
      Hard: `# Logging — Hard\n\n1. Send \`X-Debug-Token\` with a token-like value (10+ alphanumeric chars). Then read /logs. Copy and submit.`,
    },
    "command-injection": {
      Easy: `# Command Injection — Easy\n\n1. In the command input use \`; cat flag\` or \`; cat flag.txt\`. The output includes the flag. Copy and submit.`,
      Medium: "# Command Injection — Medium\n\n1. Use `| cat flag` or backticks `cat flag` or `$(cat flag)`. Copy the flag and submit.",
      Intermediate: `# Command Injection — Intermediate\n\n1. Use newline or \`&&\` (e.g. \`%0a cat flag\` or \`&& cat flag\`). Copy and submit.`,
      Hard: "# Command Injection — Hard\n\n1. Use ${IFS} or %0a (e.g. cat${IFS}flag.txt). Copy the flag and submit.",
    },
    "file-upload": {
      Easy: `# File Upload — Easy\n\n1. Upload an .html file with \`<script>alert(1)</script>\`. Open the returned file URL; the response includes the flag. Copy and submit.`,
      Medium: `# File Upload — Medium\n\n1. Use .htm or double extension (e.g. file.html.txt). Content should still have script or onerror. Copy the flag and submit.`,
      Intermediate: `# File Upload — Intermediate\n\n1. Use .svg, .xml, or .xhtml with script/onload. Copy the flag and submit.`,
      Hard: `# File Upload — Hard\n\n1. Try a polyglot file, .svgz, or encoding in the filename. Copy the flag and submit.`,
    },
    "open-redirect": {
      Easy: `# Open Redirect — Easy\n\n1. Use \`url=admin\` or \`url=callback\` or \`url=internal\`. The API returns the flag. Copy and submit.`,
      Medium: `# Open Redirect — Medium\n\n1. Try \`url=%61dmin\` or \`url=//admin\`. Copy the flag and submit.`,
      Intermediate: `# Open Redirect — Intermediate\n\n1. Use @ or subdomain trick (e.g. \`url=evil.com@our-domain\`). Copy the flag and submit.`,
      Hard: `# Open Redirect — Hard\n\n1. Use Unicode or rare encoding for 'admin'. Copy the flag and submit.`,
    },
    deserialization: {
      Easy: `# Deserialization — Easy\n\n1. POST JSON with \`__proto__\`, \`constructor\`, or \`flag\` to the parse endpoint. The response reveals the flag. Copy and submit.`,
      Medium: `# Deserialization — Medium\n\n1. Use \`type\`, \`__type\`, or \`$type\` in the payload. Copy the flag and submit.`,
      Intermediate: `# Deserialization — Intermediate\n\n1. Use \`gadget\` or \`chain\` with nested objects. Copy the flag and submit.`,
      Hard: `# Deserialization — Hard\n\n1. Use keys like \`readObject\`, \`invoke\`, \`getRuntime\`. Copy the flag and submit.`,
    },
  };

  // Fallback: one base solution per slug when no per-difficulty content exists.
  const exampleSolutionBySlug: Record<string, string> = {
    "sql-injection": `# Example solution — SQL Injection

## What to do

1. **Open the lab** and wait for the mock blog/search page to load.
2. **Find the search input** (search box on the page).
3. **Click in the search box** and type exactly: \`' OR '1'='1\` (quote, space, OR, space, quote, 1, equals quote 1). Then press Enter or click Search.
4. **Look at the results.** You should see more rows than a normal search; one row (e.g. an admin or extra entry) will contain the **flag** in the format \`FLAG{sql-injection-...-xxxxxxxx}\`.
5. **Copy the full flag** (including \`FLAG{...}\`).
6. **Click "Submit flag"** in the lab header, paste the flag, and submit.

## If that payload does not work

- Try: \`' OR 1=1 --\` (quote, space, OR, 1=1, space, two hyphens).
- Or: \`1' OR '1'='1\`
- Check the response (table or list) for a row that contains the flag.`,
    xss: `# Example solution — XSS

## What to do

1. **Open the lab** and find the **search** (or query) input on the page.
2. **Type a search** that will be reflected (e.g. \`test\`) and note where your input appears.
3. **Try injecting a script.** In the search box type: \`<script>alert(1)</script>\` and submit. If an alert appears, the page reflects your input without sanitization.
4. **Get the flag.** The app may put the flag in the API response or in a global. Try a payload that reads it (e.g. use the existing callback the page uses). Check the network tab for the API that returns \`flagForCallback\` and craft a script that runs in the page and shows that value.
5. **Copy the flag** from the alert or console, then click **Submit flag** in the lab header and submit.`,
    idor: `# Example solution — IDOR

## What to do

1. **Open the lab.** You will see a user portal with a list of users (e.g. User #1, #2, #3) and a profile area.
2. **Click "User #1"** (or the first user). The profile area shows that user's data.
3. **Change the user.** Click **User #2** or **User #42** (or change the URL if you see something like \`/user/1\` to \`/user/42\`). The profile may load a different user's data.
4. **Look for the flag.** For another user (e.g. 42 or 2), the response may include a \`flag\` field. Copy it.
5. **Submit.** Click **Submit flag** in the lab header and paste the flag.`,
    "path-traversal": `# Example solution — Path Traversal

## What to do

1. **Open the lab** and find any **download** or **file** link or form (e.g. "Download file", or a URL with \`file=\`).
2. **Try a direct filename.** If there is a \`file\` parameter, try \`?file=flag.txt\` (or \`file=flag\`) in the URL and submit or open the link.
3. **If that fails,** try path traversal: \`?file=../../../flag.txt\` or \`?file=....//....//....//etc/flag.txt\` (or whatever path the app might use).
4. **Open or view the response.** The body may contain the flag. Copy it.
5. **Submit flag** in the lab header.`,
    csrf: `# Example solution — CSRF

## What to do

1. **Open the lab.** You will see a transfer form (e.g. "Transfer to", "Amount").
2. **Fill the form:** put any "to" (e.g. \`user2\`) and any **amount** (e.g. \`100\`).
3. **Submit the form** (click Transfer / Submit). The server may respond with a **flag** in the response body or in the page.
4. **Copy the flag** and click **Submit flag** in the lab header. If the flag is not on the page, open DevTools → Network, submit again, and check the response JSON for a \`flag\` field.`,
    ssrf: `# Example solution — SSRF

## What to do

1. **Open the lab** and find the input that asks for a **URL** (e.g. "Fetch URL", "Enter URL").
2. **Enter a URL** the server will fetch. Try: \`http://169.254.169.254/\` or \`http://localhost/flag\` or \`internal\` (the lab may simulate internal endpoints).
3. **Submit** and check the response. The server fetch result may contain the **flag**.
4. **Copy the flag** and submit it in the lab header.`,
    "security-misconfig": `# Example solution — Security Misconfiguration

## What to do

1. **Open the lab** and note the app base URL.
2. **Try these paths in the browser:** \`/debug\`, \`/backups\`, \`/backups/flag.txt\`, \`/admin\`.
3. **Open \`/debug\`** — it may show hints or config. **Open \`/backups/\` or \`/backups/flag.txt\`** — a file may contain the flag.
4. **Copy the flag** from the page or file content.
5. **Submit flag** in the lab header.`,
    "crypto-failures": `# Example solution — Cryptographic Failures

## What to do

1. **Open the lab** and find where you can **verify** a token or submit a value (e.g. a form or API that "verifies" something).
2. **Send the expected flag format** (e.g. \`FLAG{crypto-failures-Easy-xxxxxxxx}\` with a placeholder) or use the app flow to get a token. The app may use a weak hash and reveal the flag when the token matches.
3. **Check the response** (page or JSON) for the real flag.
4. **Copy it** and submit in the lab header.`,
    "command-injection": `# Example solution — Command Injection

## What to do

1. **Open the lab** and find an input that runs a **command** (e.g. "Ping", "Run command", hostname input).
2. **Type a normal value** (e.g. \`127.0.0.1\`) and submit. See how the output looks.
3. **Inject a command.** Try: \`; cat flag.txt\` or \`| cat flag.txt\` or \`$(cat flag.txt)\` (depending on what the app accepts). The output may include the flag.
4. **Copy the flag** from the output and submit in the lab header.`,
    "file-upload": `# Example solution — File Upload

## What to do

1. **Open the lab** and find the **upload** form (choose file, then upload).
2. **Upload a file** (e.g. a small text file or the lab may accept HTML). Upload it and note the response or the URL it is saved to (e.g. \`/file/123\`).
3. **Open that URL** in the browser (e.g. \`/file/123\`) or trigger the app to serve/execute the file. The response may contain the flag.
4. **Copy the flag** and submit in the lab header.`,
    "open-redirect": `# Example solution — Open Redirect

## What to do

1. **Open the lab** and find a link or form that uses a **URL** parameter (e.g. \`url=\`, \`next=\`, \`return=\`).
2. **Try \`url=internal\` or \`url=admin/callback\` or a full URL** the app might treat as internal. Submit or follow the link.
3. **Check the response or the page you are redirected to.** The app may return the flag on an internal callback.
4. **Copy the flag** and submit in the lab header.`,
    deserialization: `# Example solution — Insecure Deserialization

## What to do

1. **Open the lab** and find where you can **send a payload** (e.g. cookie, POST body, "Parse" endpoint).
2. **Send a crafted payload** that the app will deserialize. Try including strings like \`flag\`, \`__proto__\`, or \`constructor\` in the payload (as the lab expects). Check the response.
3. **If the app returns the flag** in the response, copy it.
4. **Submit flag** in the lab header.`,
    logging: `# Example solution — Logging

## What to do

1. **Open the lab** and find a **visit** or **logs** URL (e.g. \`/visit\`, \`/logs\`).
2. **Visit a URL** that causes the app to log a header or value (e.g. send a request with a header like \`X-Flag: test\` or hit \`/visit?url=...\`).
3. **Open the logs page** (e.g. \`/logs\`). The logged value may be the flag or contain it.
4. **Copy the flag** and submit in the lab header.`,
    "error-handling": `# Example solution — Error Handling

## What to do

1. **Open the lab** and find a way to **trigger an error** (e.g. \`/api/vuln/error-handling/trigger-error\`, or invalid input).
2. **Trigger the error** (call the endpoint or submit bad data).
3. **Read the error response** (status 500 or JSON). The body may leak the **flag** or a path to it.
4. **Copy the flag** and submit in the lab header.`,
  };

  /** Returns solution content for this challenge and difficulty. Prefer per-difficulty content when available. */
  function getSolutionContent(slug: string, difficulty: string): string {
    const byDiff = solutionContentBySlugAndDifficulty[slug] as Record<string, string> | undefined;
    const perDifficulty = byDiff?.[difficulty];
    if (perDifficulty && perDifficulty.trim()) return perDifficulty.trim();
    const base = exampleSolutionBySlug[slug];
    if (!base) return `# Example solution (${difficulty})\n\nComplete the lab steps for this difficulty. Find the flaw, obtain the flag, and submit it.`;
    const note =
      difficulty === "Medium"
        ? "**For Medium:** Use alternative payloads if the first is blocked (encoding, different parameter).\n\n---\n\n"
        : difficulty === "Intermediate"
          ? "**For Intermediate:** Bypass light filters with encoding or different syntax.\n\n---\n\n"
          : difficulty === "Hard"
            ? "**For Hard:** Stricter validation; combine techniques or use advanced bypasses.\n\n---\n\n"
            : "";
    return note ? `${note}${base}` : base;
  }

  const challengesWithVariants = await prisma.challenge.findMany({
    include: { variants: true },
  });
  for (const c of challengesWithVariants) {
    for (const variant of c.variants) {
      const content = getSolutionContent(c.slug, variant.difficulty);
      const existing = await prisma.solution.findUnique({
        where: { challengeVariantId: variant.id },
      });
      if (!existing) {
        await prisma.solution.create({
          data: {
            challengeVariantId: variant.id,
            content,
            unlockCost: 50,
            cooldownMinutes: 30,
          },
        });
        console.log("Seeded solution for:", c.slug, variant.difficulty);
      } else {
        await prisma.solution.update({
          where: { challengeVariantId: variant.id },
          data: { content },
        });
        console.log("Updated solution for:", c.slug, variant.difficulty);
      }
    }
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
