/**
 * Difficulty-based validation for vuln labs.
 * Each function returns true only if the user's input counts as a valid exploit
 * for the given difficulty (simulating progressively stricter WAFs/filters).
 * Easy = simple payload works; Hard = only advanced bypasses accepted.
 */

const D = ["easy", "medium", "intermediate", "hard", "veryhard"] as const;
type Difficulty = (typeof D)[number];

function norm(d: string): Difficulty {
  const lower = (d ?? "easy").toLowerCase();
  return D.includes(lower as Difficulty) ? (lower as Difficulty) : "easy";
}

function level(d: string): number {
  return D.indexOf(norm(d));
}

// ---- XSS: reflected payload must bypass simulated filter for that difficulty ----
export function xssPasses(payload: string, difficulty: string): boolean {
  const p = (payload ?? "").trim();
  if (!p || !p.includes("<") || !p.includes(">")) return false;
  const L = level(difficulty);
  const lower = p.toLowerCase();

  // Easy: basic <script> works
  if (L <= 0) return /<script[\s>]/.test(lower) || /<\/script/.test(lower);

  // Medium: <script> blocked; need event handler (onerror, onload) or img/svg/body
  if (L <= 1) {
    if (/<script[\s>]|<\/script/.test(lower)) return false;
    return (
      /on\w+\s*=/.test(p) ||
      /<img[\s>]/.test(lower) ||
      /<svg[\s\/>]/.test(lower) ||
      /<body[\s>]/.test(lower) ||
      /<input[^>]+type\s*=\s*["']?image/.test(lower)
    );
  }

  // Intermediate: script, img, svg, onerror, onload blocked; need onclick, ontoggle, etc.
  if (L <= 2) {
    if (
      /<script|<\/script|<img|<svg|<body|onerror\s*=|onload\s*=/.test(lower)
    )
      return false;
    return (
      /onclick\s*=|onmouseover\s*=|ontoggle\s*=|onstart\s*=|onfocus\s*=/.test(
        lower
      ) ||
      /<details|<marquee|<input|<button/.test(lower) ||
      /form[^>]+action\s*=\s*["']?javascript:/.test(lower)
    );
  }

  // Hard: most tags/events blocked; need data:, object, embed, encoding, or obscure
  if (L <= 3) {
    if (
      /<script|<img|<svg|<body|<details|<marquee|onerror|onload|onclick|onmouseover|ontoggle|onstart|onfocus/.test(
        lower
      )
    )
      return false;
    return (
      /data:\s*text\/html|data:\s*image\/svg|javascript\s*:/i.test(p) ||
      /<object\s+data=|<embed\s+src=|<iframe\s+src=/i.test(p) ||
      /&#x3c;|&#60;|\\x3c|%3c/i.test(p) || // encoded <
      /<isindex|<base\s+href=/i.test(p)
    );
  }

  // VeryHard: only very obscure (e.g. double encoding, rare vector)
  if (
    /<script|<img|<svg|<body|onerror|onload|onclick|onmouseover|ontoggle|onstart|onfocus|data:\s*text\/html|javascript\s*:|<object|<embed|<iframe|&#x3c|&#60|%3c/.test(
      lower
    )
  )
    return false;
  return /&#x3c;script|%253cscript|\\u003cscript/i.test(p) || /<math|<maction/i.test(p);
}

// ---- SQLi: simulated query bypass ----
export function sqliPasses(input: string, difficulty: string): boolean {
  const q = (input ?? "").trim();
  const L = level(difficulty);
  const lower = q.toLowerCase();

  // Easy: classic ' OR '1'='1 or 1=1
  if (L <= 0)
    return (
      q.includes("'") &&
      (lower.includes(" or ") || lower.includes("1=1") || lower.includes("' or '1'='1"))
    );

  // Medium: OR and = blocked in simple form; need UNION or --
  if (L <= 1) {
    if (lower.includes("' or '1'='1") || (lower.includes(" or ") && lower.includes("1=1")))
      return false;
    return (
      /union\s+select|union\s+all\s+select/i.test(q) ||
      /'\s*--|"\s*--|;\s*--/.test(q) ||
      /'\s*;\s*select|"\s*;\s*select/i.test(q)
    );
  }

  // Intermediate: UNION and -- blocked; need blind or encoded
  if (L <= 2) {
    if (/union\s+select|'\s*--|"\s*--/.test(lower)) return false;
    return (
      /sleep\s*\(|benchmark\s*\(|pg_sleep|waitfor\s+delay/i.test(q) ||
      /'\s*and\s+1\s*=\s*1|'\s*and\s+true|convert\s*\(|char\s*\(/i.test(q) ||
      /%27|%22|0x[0-9a-f]+/i.test(q)
    );
  }

  // Hard: strict; need comment tricks (# or /* */), double encoding, or rare syntax
  if (L <= 3) {
    if (
      /union|--|sleep|benchmark|pg_sleep|waitfor|'\s*and\s+1\s*=\s*1|convert\s*\(|char\s*\(/i.test(
        q
      )
    )
      return false;
    return (
      q.includes("'") &&
      (/\/\*.*\*\//.test(q) ||
        /'\s*#|'\s*\/\*|\*\/\s*'/.test(q) ||
        /%2527|%255c%2527/i.test(q) ||
        /`|\[.*\]/.test(q))
    );
  }

  return q.includes("'") && (/\/\*!?[0-9]*/.test(q) || /'\s*;\s*\/\*/.test(q));
}

// ---- Command injection ----
export function cmdInjectionPasses(input: string, difficulty: string): boolean {
  const cmd = (input ?? "").trim();
  const L = level(difficulty);
  const lower = cmd.toLowerCase();

  // Easy: ; works
  if (L <= 0) return cmd.includes(";") && (cmd.includes("cat") || cmd.includes("id") || cmd.includes("ls") || cmd.includes("flag"));

  // Medium: ; blocked; need | or ` or $(
  if (L <= 1) {
    if (cmd.includes(";")) return false;
    return (
      (cmd.includes("|") || cmd.includes("`") || cmd.includes("$(")) &&
      (lower.includes("cat") || lower.includes("id") || lower.includes("ls") || lower.includes("flag"))
    );
  }

  // Intermediate: ; | ` $( blocked; need newline or &&
  if (L <= 2) {
    if (cmd.includes(";") || cmd.includes("|") || cmd.includes("`") || cmd.includes("$("))
      return false;
    return (
      (cmd.includes("\n") || cmd.includes("&&") || cmd.includes("||")) &&
      (lower.includes("cat") || lower.includes("id") || lower.includes("flag"))
    );
  }

  // Hard: need ${IFS}, or %0a, or other obscure
  if (L <= 3) {
    if (
      cmd.includes(";") ||
      cmd.includes("|") ||
      cmd.includes("`") ||
      cmd.includes("$(") ||
      cmd.includes("&&") ||
      cmd.includes("\n")
    )
      return false;
    return (
      (cmd.includes("${IFS}") ||
        cmd.includes("$IFS") ||
        cmd.includes("%0a") ||
        cmd.includes("\t") ||
        /\${\s*[^}]*\s*}/.test(cmd)) &&
      (lower.includes("cat") || lower.includes("flag") || lower.includes("id"))
    );
  }

  return cmd.includes("${") && (lower.includes("cat") || lower.includes("flag"));
}

// ---- Path traversal ----
export function pathTraversalPasses(input: string, difficulty: string): boolean {
  const file = (input ?? "").trim();
  const L = level(difficulty);
  const lower = file.toLowerCase();

  // Easy: .. or flag.txt
  if (L <= 0) return file.includes("..") || lower.includes("flag");

  // Medium: literal .. blocked; need URL encoding
  if (L <= 1) {
    if (file.includes("..")) return false;
    return (
      (file.includes("%2e%2e") || file.includes("%2e%2e%2f") || file.includes("..%2f")) &&
      (lower.includes("flag") || lower.includes("etc") || lower.includes("passwd"))
    );
  }

  // Intermediate: %2e blocked; need double encoding or \..\
  if (L <= 2) {
    if (file.includes("..") || file.includes("%2e%2e")) return false;
    return (
      /%252e%252e|%c0%ae%c0%ae|\\.\\.\\/.test(file) ||
      (file.includes("\\") && lower.includes("flag"))
    );
  }

  // Hard: strict; need overlong or unicode
  if (L <= 3) {
    if (/\.\.|%2e%2e|%252e|\\\.\./.test(file)) return false;
    return /%c0%ae|%e0%80%ae|\\u002e/i.test(file) && lower.includes("flag");
  }

  return /%c0%ae|%e0%80%ae/.test(file);
}

// ---- SSRF ----
export function ssrfPasses(url: string, difficulty: string): boolean {
  const u = (url ?? "").trim().toLowerCase();
  const L = level(difficulty);

  // Easy: 169.254.169.254 or localhost or metadata
  if (L <= 0)
    return (
      u.includes("169.254.169.254") ||
      u.includes("localhost") ||
      u.includes("metadata") ||
      u.includes("internal")
    );

  // Medium: those blocked; need 127.0.0.1 or 0.0.0.0 or loopback
  if (L <= 1) {
    if (
      u.includes("169.254.169.254") ||
      u.includes("localhost") ||
      u.includes("metadata")
    )
      return false;
    return (
      u.includes("127.0.0.1") ||
      u.includes("0.0.0.0") ||
      u.includes("loopback") ||
      u.includes("::1")
    );
  }

  // Intermediate: need decimal IP or [::1]
  if (L <= 2) {
    if (
      u.includes("127.0.0.1") ||
      u.includes("0.0.0.0") ||
      u.includes("localhost") ||
      u.includes("169.254")
    )
      return false;
    return (
      u.includes("2130706433") || // 127.0.0.1 as decimal
      u.includes("[::1]") ||
      u.includes("0x7f000001") ||
      /http:\/\/[0-9]{8,}/.test(u)
    );
  }

  // Hard: need redirect or DNS rebinding style
  if (L <= 3) {
    if (
      u.includes("127") ||
      u.includes("0.0.0.0") ||
      u.includes("2130706433") ||
      u.includes("::1")
    )
      return false;
    return (
      u.includes("redirect") ||
      u.includes("rebind") ||
      u.includes("nip.io") ||
      u.includes("xip.io") ||
      u.includes("localtest.me")
    );
  }

  return u.includes("nip.io") || u.includes("xip.io");
}

// ---- IDOR: which id param value ----
export function idorPasses(idParam: string, difficulty: string): boolean {
  const id = (idParam ?? "").trim();
  const L = level(difficulty);

  // Easy: 42 or 2
  if (L <= 0) return id === "42" || id === "2";

  // Medium: numeric 42/2 blocked; need 041 or 0x2a
  if (L <= 1) {
    if (id === "42" || id === "2") return false;
    return id === "041" || id === "0x2a" || id === "52" || id === "0x32";
  }

  // Intermediate: need array or JSON style
  if (L <= 2) {
    if (["42", "2", "041", "0x2a", "52"].includes(id)) return false;
    return (
      id.includes("42") ||
      id === "[]" ||
      id.startsWith("[") ||
      id === '{"id":42}'
    );
  }

  // Hard: need header override or odd encoding
  if (L <= 3) {
    if (id === "42" || id === "2" || id === "041" || id === "0x2a") return false;
    return (
      id === "042" ||
      id === "00042" ||
      /^[+-]?42$/.test(id) ||
      id === "42.0"
    );
  }

  return id === "042" || id === "42.0";
}

// ---- Open redirect ----
export function openRedirectPasses(url: string, difficulty: string): boolean {
  const u = (url ?? "").trim().toLowerCase();
  const L = level(difficulty);

  // Easy: admin, callback, internal
  if (L <= 0)
    return (
      u.includes("admin") || u.includes("callback") || u.includes("internal")
    );

  // Medium: literal blocked; need encoding
  if (L <= 1) {
    if (u.includes("admin") || u.includes("callback")) return false;
    return (
      u.includes("%61dmin") ||
      u.includes("adm%69n") ||
      u.includes("//admin") ||
      u.includes("%2f%2fadmin")
    );
  }

  // Intermediate: need @ or subdomain trick
  if (L <= 2) {
    if (u.includes("admin") || u.includes("%61dmin") || u.includes("//admin"))
      return false;
    return (
      u.includes("@") ||
      u.includes("evil.com@our-domain") ||
      u.includes(".our-domain.com")
    );
  }

  // Hard: unicode or rare
  if (L <= 3) {
    if (u.includes("admin") || u.includes("@") || u.includes("%61dmin"))
      return false;
    return (
      u.includes("ⓐdmin") ||
      u.includes("ａdmin") ||
      /%u0061dmin|%c0%61dmin/i.test(u)
    );
  }

  return /%u0061|%c0%61/.test(u);
}

// ---- CSRF: require different "proof" per difficulty (simulated) ----
export function csrfPasses(
  _body: unknown,
  headers: Record<string, string | string[] | undefined>,
  difficulty: string
): boolean {
  const L = level(difficulty);
  const referer = (headers.referer as string) ?? "";
  const origin = (headers.origin as string) ?? "";
  const custom = (headers["x-requested-with"] as string) ?? "";
  const token = (headers["x-csrf-token"] as string) ?? "";

  // Easy: any POST (no check)
  if (L <= 0) return true;

  // Medium: must have Referer from our domain
  if (L <= 1) return /localhost|127\.0\.0\.1|our-app\.com/.test(referer);

  // Intermediate: must have custom header
  if (L <= 2) return custom.toLowerCase() === "xmlhttprequest" || custom.length > 0;

  // Hard: must have valid-looking CSRF token (simulated: non-empty and long)
  if (L <= 3) return token.length >= 16 && /^[a-zA-Z0-9_-]+$/.test(token);

  return token.length >= 32;
}

// ---- Logging: how header is sent ----
export function loggingPasses(
  headerValue: string | undefined,
  headerName: string,
  difficulty: string
): boolean {
  const L = level(difficulty);
  const name = (headerName ?? "").toLowerCase();
  const val = (headerValue ?? "").trim();

  // Easy: X-Flag with any value
  if (L <= 0) return name === "x-flag" && val.length > 0;

  // Medium: X-Flag blocked; need alternate header
  if (L <= 1) {
    if (name === "x-flag") return false;
    return (
      (name === "x-forwarded-flag" ||
        name === "x-real-flag" ||
        name === "flag") &&
      val.length > 0
    );
  }

  // Intermediate: only specific name
  if (L <= 2) return name === "x-debug-token" && val.length > 0;

  // Hard: header value must match pattern (e.g. looks like token)
  if (L <= 3)
    return (
      name === "x-debug-token" &&
      val.length >= 10 &&
      /^[a-zA-Z0-9_-]+$/.test(val)
    );

  return name === "authorization" && val.toLowerCase().startsWith("bearer ");
}

// ---- Deserialization: payload complexity ----
export function deserializationPasses(payload: string, difficulty: string): boolean {
  const p = (payload ?? "").trim();
  const L = level(difficulty);
  const lower = p.toLowerCase();

  // Easy: __proto__, constructor, or "flag"
  if (L <= 0)
    return (
      lower.includes("__proto__") ||
      lower.includes("constructor") ||
      lower.includes('"flag"') ||
      lower.includes("flag")
    );

  // Medium: those blocked; need type or other key
  if (L <= 1) {
    if (
      lower.includes("__proto__") ||
      lower.includes("constructor") ||
      (lower.includes("flag") && !lower.includes("type"))
    )
      return false;
    return (
      lower.includes("type") ||
      lower.includes("__type") ||
      lower.includes("class") ||
      lower.includes("$type")
    );
  }

  // Intermediate: need nested/chained
  if (L <= 2) {
    if (
      lower.includes("__proto__") ||
      lower.includes("constructor") ||
      lower.includes('"type"')
    )
      return false;
    return (
      (lower.includes("gadget") || lower.includes("chain")) &&
      (lower.includes("{") && (p.match(/{/g)?.length ?? 0) >= 2)
    );
  }

  // Hard: very specific
  if (L <= 3) {
    if (
      lower.includes("__proto__") ||
      lower.includes("constructor") ||
      lower.includes("gadget")
    )
      return false;
    return (
      lower.includes("readobject") ||
      lower.includes("invoke") ||
      lower.includes("getruntime")
    );
  }

  return lower.includes("invoke") || lower.includes("getruntime");
}

// ---- Crypto: leak vs no-leak ----
export function cryptoPasses(
  tokenSubmitted: string,
  correctHash: string,
  correctFlag: string,
  difficulty: string
): boolean {
  const L = level(difficulty);
  const matchHash = tokenSubmitted === correctHash;
  const matchFlag = tokenSubmitted === correctFlag;

  // Easy: submit hash from /leak
  if (L <= 0) return matchHash || matchFlag;

  // Medium: /leak returns salted; must crack or use timing (we accept hash or flag)
  if (L <= 1) return matchHash || matchFlag;

  // Intermediate: /leak disabled; must use other leak (we accept only flag)
  if (L <= 2) return matchFlag && !matchHash;

  // Hard: no direct leak; token must be guessed/cracked (accept long hex)
  if (L <= 3)
    return (
      matchFlag ||
      (tokenSubmitted.length >= 32 && /^[a-f0-9]+$/i.test(tokenSubmitted))
    );

  return matchFlag;
}

// ---- File upload: extension/content ----
export function fileUploadPasses(
  filename: string,
  content: string,
  difficulty: string
): boolean {
  const name = (filename ?? "").toLowerCase();
  const c = (content ?? "").toLowerCase();
  const L = level(difficulty);

  // Easy: .html with script or FLAG
  if (L <= 0)
    return (
      (name.endsWith(".html") || name.endsWith(".htm")) &&
      (c.includes("<script") || c.includes("flag") || c.includes("alert"))
    );

  // Medium: .html blocked; need .htm or double ext
  if (L <= 1) {
    if (name.endsWith(".html")) return false;
    return (
      (name.endsWith(".htm") ||
        name.includes(".html.") ||
        name.endsWith(".php.html")) &&
      (c.includes("<script") || c.includes("onerror") || c.includes("onload"))
    );
  }

  // Intermediate: need SVG or polyglot
  if (L <= 2) {
    if (name.endsWith(".html") || name.endsWith(".htm")) return false;
    return (
      (name.endsWith(".svg") || name.endsWith(".xml") || name.endsWith(".xhtml")) &&
      (c.includes("<script") || c.includes("onload") || c.includes("svg"))
    );
  }

  // Hard: strict; need content-type trick or rare
  if (L <= 3) {
    if (
      name.endsWith(".html") ||
      name.endsWith(".htm") ||
      name.endsWith(".svg")
    )
      return false;
    return (
      (name.endsWith(".png") && c.includes("<script")) ||
      (name.endsWith(".jpg") && c.includes("script")) ||
      name.endsWith(".svgz") ||
      name.endsWith(".svg%00")
    );
  }

  return name.endsWith(".svgz") || (name.endsWith(".gif") && c.includes("script"));
}

// ---- Security misconfig: path to backup ----
export function securityMisconfigPasses(pathParam: string, difficulty: string): boolean {
  const file = (pathParam ?? "").trim().toLowerCase();
  const L = level(difficulty);

  // Easy: flag.txt or flag
  if (L <= 0) return file.includes("flag");

  // Medium: flag.txt blocked; need flag.bak or backup/flag
  if (L <= 1) {
    if (file === "flag.txt" || file === "flag") return false;
    return (
      file.includes("flag.bak") ||
      file.includes("flag.backup") ||
      file.includes("backup") ||
      file === "token.txt"
    );
  }

  // Intermediate: need traversal in path
  if (L <= 2) {
    if (file.includes("flag.bak") || file === "token.txt") return false;
    return file.includes("..") || file.includes("%2e%2e") || file.includes("flag/../");
  }

  // Hard: obscure path
  if (L <= 3) {
    if (file.includes("..") || file.includes("flag.bak")) return false;
    return (
      file.includes(".secret") ||
      file.includes("config/flag") ||
      file.includes("env.flag")
    );
  }

  return file.includes(".secret") || file.includes("config/flag");
}

// ---- Error handling: how error is triggered (query params) ----
export function errorHandlingPasses(
  queryParams: Record<string, string | string[] | undefined>,
  difficulty: string
): boolean {
  const L = level(difficulty);
  const q = queryParams ?? {};
  const keys = Object.keys(q).map((k) => k.toLowerCase());
  const vals = Object.values(q)
    .flat()
    .filter((v): v is string => typeof v === "string")
    .join(" ")
    .toLowerCase();

  // Easy: any request to trigger-error
  if (L <= 0) return true;

  // Medium: must send specific param
  if (L <= 1) return keys.some((k) => k.includes("debug") || k.includes("trace")) || vals.includes("verbose");

  // Intermediate: must send header (we use query for sim: stack=1)
  if (L <= 2) return keys.length >= 2 || keys.includes("stack") || vals.includes("stack");

  // Hard: must send exact param
  if (L <= 3) return keys.includes("leak") || keys.includes("token") || vals.includes("token");

  return keys.includes("admin") || vals.includes("secret");
}
