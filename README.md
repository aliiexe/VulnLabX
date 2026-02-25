# VulnLabX — Personal CTF Web App

**Local-only CTF-style training platform** for practicing the OWASP Top 10 and common web vulnerabilities. Built with Next.js, Express, Clerk (auth), and PostgreSQL.

---

## ⚠️ Safety notice

**This platform is for controlled, local use only.**

- **Do not deploy** the vulnerable pages to any public or production environment.
- The application contains **intentionally vulnerable code** for training purposes.
- Use **Docker** and an **isolated network** while testing.
- A warning modal is shown on first login about the intentionally vulnerable environment.

---

## Platform overview

| Item | Details |
|------|--------|
| **Frontend** | Next.js 15 (App Router), React, Tailwind CSS, Clerk |
| **Backend** | Express (Node.js 18), Clerk JWT verification |
| **Database** | PostgreSQL 15, Prisma ORM |
| **Auth** | Clerk (sign up / sign in) |
| **Run options** | **Docker** (recommended) or **npm** (Node + Postgres required) |

You can run the full stack with **Docker only** (no need to install Node or Postgres on your machine), or run backend and frontend with **npm** and use Docker just for Postgres (or your own DB).

---

## How to run the app

### Option 1 — Docker (recommended)

Runs frontend, backend, and Postgres with one command. No local Node or Postgres install needed.

1. **Install Docker**  
   [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose). On Linux: install Docker Engine and Docker Compose v2.

2. **Clone the repo** (if you haven’t already):
   ```bash
   git clone https://github.com/YOUR_USERNAME/VulnLabX.git
   cd VulnLabX
   ```

3. **Environment variables**  
   Create a `.env` file at the project root (never commit this file; it’s in `.gitignore`):
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set at least:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` — from [Clerk Dashboard](https://dashboard.clerk.com)
   - `CLERK_SECRET_KEY` — from Clerk Dashboard
   - `FLAG_SECRET` — any long random string (used for HMAC-based flags)

   For Docker, `DATABASE_URL` is set automatically by Compose. Do **not** put real secrets in the repo; use `.env` only locally.

4. **Build and run**:
   ```bash
   docker compose up --build
   ```

5. **First-time database** (once the stack is up, in another terminal):
   ```bash
   docker compose exec backend npx prisma db push
   docker compose exec backend npx prisma db seed
   ```

6. **After you change code or seed:** Rebuild and restart so the container runs the new code, then re-seed if you changed `backend/prisma/seed.ts`:
   ```bash
   docker compose up --build -d
   docker compose exec backend npx prisma db seed
   ```
   To only restart the backend (e.g. after editing backend code): `docker compose restart backend`. To apply schema changes: `docker compose exec backend npx prisma db push` then `npx prisma db seed`.

7. **Open the app**  
   - Frontend: **http://localhost:3000**  
   - Backend API: **http://localhost:4000**  
   - Postgres: internal only (no host port)

8. **Stop**:
   ```bash
   docker compose down
   ```
   To also remove database data: `docker compose down -v`.

**Docker troubleshooting** (see also `docker/README.md`):

- **Ports 3000 or 4000 in use** — Stop other apps on those ports or change mappings in `docker-compose.yml`.
- **“Failed to proxy” / ECONNREFUSED to backend** — Recreate the frontend so it gets `API_SERVER_URL`:  
  `docker compose up --build --force-recreate frontend`
- **Missing env / backend or frontend won’t start** — Ensure root `.env` exists with Clerk keys and `FLAG_SECRET`.
- **DB connection errors** — Run `docker compose down -v` then `docker compose up --build` to recreate the DB volume.

---

### Option 2 — Run with npm (Node + Postgres)

Use this if you prefer running backend and frontend locally with Node and only use Docker (or another host) for Postgres.

1. **Prerequisites**  
   Node.js 18+, Docker (for Postgres) or any PostgreSQL instance, and a [Clerk](https://clerk.com) account.

2. **Clone and install**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/VulnLabX.git
   cd VulnLabX
   npm install
   cd backend && npm install && cd ..
   cd frontend && npm install && cd ..
   ```

3. **Environment**  
   Copy the example env and fill in Clerk keys and database URL:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`: set `DATABASE_URL` (e.g. `postgresql://user:pass@localhost:5432/vulnlabx`), `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `FLAG_SECRET`.

   For the frontend:
   ```bash
   cp frontend/.env.local.example frontend/.env.local
   ```
   Set the same Clerk keys and `NEXT_PUBLIC_API_URL=http://localhost:4000` in `frontend/.env.local`.

   Ensure the backend can see `DATABASE_URL` (e.g. copy `.env` to `backend/.env` or set it in the backend directory).

4. **Database**  
   Start Postgres, then from the project root:
   ```bash
   npm run db:push
   npm run db:seed
   ```
   Or from `backend`: `npx prisma generate && npx prisma db push && npx prisma db seed`.

5. **Run the app**  
   From project root:
   ```bash
   npm run dev
   ```
   Or run in two terminals: `cd backend && npm run dev` and `cd frontend && npm run dev`.

   - Frontend: **http://localhost:3000**  
   - Backend: **http://localhost:4000**

---

## Pushing to GitHub / cloning

- **Sensitive files are ignored** via `.gitignore`: `.env`, `.env.local`, `backend/.env`, `node_modules/`, `frontend/.next/`, build artifacts, and other secrets or local-only files. **Do not commit API keys or `.env` files.**
- **After cloning**, create `.env` from `.env.example` and fill in Clerk keys and `FLAG_SECRET` (see above). For npm, also set up `frontend/.env.local` from `frontend/.env.local.example`.
- **Example files** (`.env.example`, `frontend/.env.local.example`) are committed so others know which variables to set; they contain no real secrets.

---

## Features

- **Landing** (/) — Hero, features, how it works, footer.
- **Dashboard** (/dashboard) — Completion bar, points, badges, recent activity.
- **Labs** (/rooms) — Vulnerability rooms with difficulty, hints, flag submission, solution unlock.
- **Academy** (/academy) — Educational content per vulnerability (definition, prevention, related lab).
- **Hint system** — Progressive unlock; using hints reduces max points.
- **Solution unlock** — By completing the challenge, spending points, or cooldown after first attempt.
- **Profile** (/profile) — Clerk user info and progress.

---

## Project structure

```
VulnLabX/
├── frontend/           # Next.js (App Router)
│   ├── app/            # Pages, layout
│   ├── components/     # UI components
│   ├── lib/            # API types, helpers
│   ├── Dockerfile
│   └── .env.local.example
├── backend/            # Express API
│   ├── prisma/         # schema.prisma, seed.ts
│   ├── src/            # index, routes, middleware, lib
│   ├── Dockerfile
│   └── .env.example
├── docker/             # Docker docs (see docker/README.md)
├── docker-compose.yml  # Postgres + backend + frontend
├── .env.example        # Root env template (Clerk, FLAG_SECRET)
├── .gitignore          # Secrets, node_modules, .next, etc.
└── README.md
```

---

## API overview

Protected endpoints require `Authorization: Bearer <Clerk session token>`.

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/v1/challenges | List challenges |
| GET | /api/v1/challenges/:id?difficulty= | Challenge variant metadata |
| POST | /api/v1/flags/submit | Submit flag |
| POST | /api/v1/hint | Request hint |
| GET | /api/v1/progress | User progress, badges, attempts |
| POST | /api/v1/admin/challenge | Create/update challenge (admin) |

Vulnerable endpoints under `/api/vuln/<slug>/...` return user-specific flags when the vulnerability is exploited.

---

## Flag format and verification

- **Format:** `FLAG{<slug>-<difficulty>-<token>}` (token = 8 hex chars).
- **Computation:** token from HMAC_SHA256(FLAG_SECRET, slug + difficulty + clerkUserId). Flags are not stored in plaintext; the backend verifies by recomputing.

---

## Resetting the database

**npm:** From `backend`: `npx prisma db push --force-reset && npx prisma db seed`

**Docker:**  
`docker compose exec backend npx prisma db push --force-reset`  
`docker compose exec backend npx prisma db seed`

---

## Adding new challenges

1. **Backend** — Add route under `backend/src/routes/vuln/<slug>.ts` (auth, get clerkUserId, build flag with `buildFlag()`, return on exploit).
2. **Seed** — Add entry in `backend/prisma/seed.ts` (challenges array); run `npx prisma db seed`.
3. **Frontend** — In `frontend/components/ChallengeArea.tsx`, add `case "<slug>":` and call `/api/vuln/<slug>/...` with Bearer token.
4. **Flags** — Verified in `backend/src/routes/flags.ts`; use `buildFlag()` / `verifyFlag()` from `backend/src/lib/flag.ts`.

---

## License and use

For personal and educational use in a local, isolated environment only. Do not deploy to production or expose vulnerable endpoints publicly.
