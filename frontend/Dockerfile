# VulnLabX Frontend — Next.js (development)
# Node 18 Alpine, non-root user, hot reload via volume mount

FROM node:18-alpine

# Non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001

WORKDIR /app

# Copy package files first for better layer caching
COPY package.json package-lock.json* ./

# Install dependencies (including devDependencies for dev)
RUN npm ci

# Copy app source (will be overridden by volume in dev)
COPY . .

# Ensure nextjs owns the app (for when not using volume mount)
RUN chown -R nextjs:nodejs /app

# Dev: run as root so /app/.next (volume) is writable; use non-root in production
# USER nextjs

EXPOSE 3000

# Development: hot reload (mount source at /app in compose)
CMD ["npm", "run", "dev"]
