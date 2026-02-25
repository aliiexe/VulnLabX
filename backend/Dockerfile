# VulnLabX Backend — Express (development)
# Node 18 Alpine, non-root user, hot reload via volume mount

FROM node:18-alpine

# OpenSSL 3 for Prisma engine (Alpine 3.17+ uses OpenSSL 3)
RUN apk add --no-cache openssl

# Non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S appuser -u 1001

WORKDIR /app

# Copy package files first for better layer caching
COPY package.json package-lock.json* ./

# Install dependencies (including devDependencies for tsx)
RUN npm ci

# Copy app source (will be overridden by volume in dev)
COPY . .

# Prisma generate (needs to run before start)
RUN npx prisma generate

# Ensure appuser owns the app
RUN chown -R appuser:nodejs /app

USER appuser

EXPOSE 4000

# Development: tsx watch for hot reload (mount source at /app in compose)
CMD ["npm", "run", "dev"]
