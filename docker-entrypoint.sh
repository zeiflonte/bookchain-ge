#!/usr/bin/env bash
set -e

# Ensure .env.local exists (copy from example if missing).
if [ ! -f .env.local ]; then
  if [ -f .env.local.example ]; then
    echo "==> .env.local not found — creating from .env.local.example"
    cp .env.local.example .env.local
  else
    echo "==> .env.local not found and no example — creating minimal defaults"
    cat > .env.local <<'EOF'
NEXT_PUBLIC_SOLANA_CLUSTER=devnet
NEXT_PUBLIC_PAYMENT_MODE=sol
PAYMENT_MODE=sol
ESCROW_SECRET_KEY=
NEXT_PUBLIC_ESCROW_PUBKEY=
NEXT_PUBLIC_USDC_MINT=
NEXT_PUBLIC_SOL_PER_USDC=0.001
EOF
  fi
fi

# If node_modules is empty (e.g. fresh anonymous volume), install.
if [ ! -d node_modules/next ]; then
  echo "==> Installing dependencies (pnpm install)…"
  pnpm install
fi

# Run devnet setup once, only if the escrow secret is still empty.
if ! grep -Eq '^ESCROW_SECRET_KEY=.+' .env.local; then
  echo "==> No escrow keypair found — running devnet setup (this can take a moment)…"
  # SKIP_SPL keeps first boot fast & reliable (SOL mode). Run `pnpm setup:devnet`
  # yourself later if you want the SPL demo-USDC mint.
  SKIP_SPL="${SKIP_SPL:-1}" pnpm setup:devnet || \
    echo "==> setup:devnet failed (devnet faucet may be rate-limited). You can rerun: docker compose exec web pnpm setup:devnet"
fi

echo "==> Starting: $*"
exec "$@"
