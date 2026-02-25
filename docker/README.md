# Docker setup for VulnLabX

This folder holds Docker-related documentation. Compose file and Dockerfiles live at project root.

## Quick start

From project root:

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend: http://localhost:4000
- Postgres: internal only (no host port)

## First-time database setup

After the stack is up, run migrations and seed once:

```bash
docker compose exec backend npx prisma db push
docker compose exec backend npx prisma db seed
```

## Updating code and re-seeding

After you change backend/frontend code or the seed (`backend/prisma/seed.ts`):

1. **Rebuild and restart** so containers run the new code:
   ```bash
   docker compose up --build -d
   ```
2. **Re-seed** (to apply new hints/challenges):
   ```bash
   docker compose exec backend npx prisma db seed
   ```
3. If you changed the Prisma schema, run **push** before seeding:
   ```bash
   docker compose exec backend npx prisma db push
   docker compose exec backend npx prisma db seed
   ```

To only restart the backend after small code edits: `docker compose restart backend`.

## Rebuilding after image changes

If you updated the backend image (e.g. for Prisma/OpenSSL) and the backend still fails, recreate the backend `node_modules` volume so Prisma generates the correct engine inside the container:

```bash
docker compose down
docker volume rm vulnlabx_backend_node_modules 2>/dev/null || true
docker compose up --build
```

## Environment

Copy `.env.example` to `.env` at project root and set at least:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `FLAG_SECRET`

Compose passes these into the containers; they are not baked into images.

## Troubleshooting

**"Failed to proxy http://localhost:4000" / ECONNREFUSED ::1:4000**  
The frontend container must use `API_SERVER_URL=http://backend:4000` so the Next.js server can reach the backend. If you still see proxy errors, recreate the frontend so it picks up the env:

```bash
docker compose up --build --force-recreate frontend
```

Or restart the whole stack:

```bash
docker compose down && docker compose up --build
```
