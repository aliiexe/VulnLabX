# VulnLabX — Developer notes

## How challenges work

Each challenge is implemented in two places:

1. **Backend** (`backend/src/routes/vuln/<slug>.ts`) — Intentionally vulnerable endpoint that, when “exploited,” returns the user-specific flag. The flag is computed with `buildFlag(slug, difficulty, clerkUserId)` using HMAC (see `backend/src/lib/flag.ts`). No flags are stored in plaintext.

2. **Frontend** (`frontend/components/ChallengeArea.tsx`) — Renders the challenge UI (search box, form, etc.) and calls `/api/vuln/<slug>/...` with the Clerk token in `Authorization: Bearer <token>`. The response may contain the flag when the vulnerability is triggered.

Flag verification is done in `backend/src/routes/flags.ts`: `POST /api/v1/flags/submit` with `{ challengeId, difficulty, flag }`. The server recomputes the expected token via HMAC and compares with constant-time equality.

## Challenge implementations (brief)

| Slug | Vulnerability | How to “exploit” (simulated) |
|------|----------------|------------------------------|
| sql-injection | SQL concatenation | Search with `' OR '1'='1` returns admin row with flag. |
| xss | Reflected input | Search; API returns `flagForCallback` in JSON. |
| idor | No access check on ID | GET /user/42 returns other user’s flag. |
| path-traversal | Unsanitized file param | ?file=flag.txt or path with .. returns flag. |
| csrf | No CSRF token | POST /transfer; response includes flag. |
| ssrf | Fetch user-supplied URL | url=internal or metadata-style returns flag. |
| security-misconfig | Debug/backup routes | /debug and /backups/:file return flag/hint. |
| crypto-failures | Weak hash (MD5) | Verify with token = MD5(flag) or flag to get flag. |
| error-handling | Leaky 500 response | GET /trigger-error returns JSON with leaked token. |
| logging | Sensitive data in logs | /visit then /logs returns flag. |
| command-injection | Simulated exec | cmd with ; or \| triggers “output” containing flag. |
| file-upload | No validation | Upload; served file content includes flag. |
| open-redirect | Redirect to internal | url=internal or admin/callback returns token. |
| deserialization | Simulated unsafe parse | Payload with __proto__/constructor/flag returns flag. |

All vulnerable behavior is simulated (no real SQL execution with user input, no real shell exec, no real external/metadata calls). Safe for local use only.

## Adding a new challenge

1. **Backend vuln route** — Create `backend/src/routes/vuln/<slug>.ts`, mount it in `backend/src/routes/vuln/index.ts`, use `authMiddleware`, `getClerkUserId`, and `buildFlag(slug, difficulty, clerkUserId)` to return the flag when the vuln is triggered.
2. **Seed** — Add an entry in `backend/prisma/seed.ts` (slug, title, description, vulnerabilityType, instructions, hintTexts). Run `npx prisma db seed`.
3. **Frontend** — In `frontend/components/ChallengeArea.tsx`, add a `case "<slug>":` that renders the UI and calls `/api/vuln/<slug>/...` with auth headers from `getToken()`.

No change is needed in flag verification; the same HMAC logic applies to any slug/difficulty.

## Safe patterns

- Never run real shell commands or deserialize untrusted data in a dangerous way. Simulate with stub logic.
- For SSRF, do not call real metadata endpoints; use a local stub response.
- For supply-chain–style challenges, use local JSON/stub data only.
- Log attempts and hints in the DB for audit; never store the canonical flag in plaintext.
