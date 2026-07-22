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
COPY package.json .npmrc pnpm-workspace.yaml ./
COPY pnpm-lock.yaml* ./
RUN pnpm install

# App source (shadowed by the bind-mount in docker-compose during dev,
# but present for standalone `docker run`).
COPY . .

# Entrypoint baked into the image at a path the bind-mount can't shadow, with
# CRLF stripped — so Windows/WSL line endings can never break it again.
COPY docker-entrypoint.sh /usr/local/bin/entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.sh \
    && chmod +x /usr/local/bin/entrypoint.sh

# Auto-runs devnet setup on first boot if the escrow key is missing.
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]

EXPOSE 3000
CMD ["pnpm", "dev", "--hostname", "0.0.0.0", "--port", "3000"]
