# BookChain GE — dev container (Next.js on Solana devnet)
FROM node:22-bookworm-slim

# pnpm via corepack
RUN corepack enable

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1 \
    # reliable file watching for bind-mounted source (WSL/Windows/Docker)
    WATCHPACK_POLLING=true \
    CHOKIDAR_USEPOLLING=true

# Install dependencies first (better layer caching).
# .npmrc sets strict-peer-dependencies=false so React 19 peer-deps don't break.
COPY package.json .npmrc ./
COPY pnpm-lock.yaml* ./
RUN pnpm install

# App source (shadowed by the bind-mount in docker-compose during dev,
# but present for standalone `docker run`).
COPY . .

# Auto-runs devnet setup on first boot if the escrow key is missing.
ENTRYPOINT ["/usr/bin/env", "bash", "docker-entrypoint.sh"]

EXPOSE 3000
CMD ["pnpm", "dev", "--hostname", "0.0.0.0", "--port", "3000"]
