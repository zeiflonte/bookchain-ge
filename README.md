# BookChain GE 🇬🇪⛓️

**Crypto-escrow bookings for Georgian small businesses.** Guest houses, car &
apartment rentals, guides and tours — paid in **USDC on Solana**, held in
**escrow** until the service is confirmed, then released to the merchant. Plus a
built-in guide on legalizing and cashing out to **GEL (lari)**.

> Hackathon MVP · Solana track (Superteam Georgia) · **devnet only, no real money**.

---

## Why Solana is meaningful here

The escrow logic *is* the product. A tourist holding crypto pays a local
business directly — no exchange hunting, no cards, ~$0.001 fees, settlement in
seconds. Funds are protected by escrow and only paid out on confirmation.
Without the wallet + on-chain settlement, the product doesn't exist.

## The escrow flow

```
Guest wallet ──pay──▶ Platform escrow (custodial) ──release──▶ Merchant wallet
  (Phantom)        PENDING → PAID_ESCROW              → RELEASED
```

- **Custodial escrow** — a single platform keypair holds funds. The **guest**
  confirms the service was delivered (classic escrow / buyer protection), which
  triggers the server-signed payout to the merchant. (Non-custodial PDA/Anchor
  is a roadmap item, intentionally out of scope.)
- **No database** — booking state lives in memory (a `Map`); catalog is mock
  data in TypeScript.
- **Two payment modes** via `PAYMENT_MODE`:
  - `sol` *(default)* — native SOL transfers. Works out of the box, great for a
    reliable demo.
  - `spl` — a custom devnet SPL token used as "USDC (demo)" (full control over
    mint/faucet). Falls back cleanly if you don't want to set up a mint.

## Tech stack

Next.js 15 (App Router, `src/`) · TypeScript · Tailwind + shadcn-style UI ·
`@solana/web3.js` · `@solana/spl-token` · `@solana/wallet-adapter-*` (Phantom,
devnet) · `qrcode.react` (Solana Pay) · `zod`.

## Getting started — Docker (recommended, one command)

No Node/pnpm needed on your machine — just Docker.

```bash
docker compose up --build
# open http://localhost:3000
```

On first boot the container automatically:
1. installs dependencies,
2. generates the escrow keypair, airdrops devnet SOL, and writes `.env.local`
   (SOL mode — the reliable demo path),
3. starts the dev server with hot reload.

Useful follow-ups:

```bash
# create the demo-USDC SPL mint too, and fund your Phantom wallet
docker compose exec web env SKIP_SPL=0 TEST_WALLETS=<yourPhantomPubkey> pnpm setup:devnet

# logs / stop
docker compose logs -f web
docker compose down
```

> If the devnet faucet is rate-limited during setup, fund the escrow manually at
> <https://faucet.solana.com> using the pubkey printed in the logs, then
> `docker compose restart web`.

## Getting started — Dev Container (VS Code / Cursor)

Open the folder and run **"Dev Containers: Reopen in Container"**. It reuses the
Compose setup, so the app boots inside the container (port 3000 is forwarded),
with ESLint / Tailwind / Prettier extensions and `git` + `gh` preinstalled.
Edit and run everything in the Linux container — no WSL path quirks.

## Getting started — local (without Docker)

```bash
# 1. Install deps (React 19 peer-deps handled via .npmrc)
pnpm install

# 2. Generate the escrow keypair + (optionally) a demo USDC mint,
#    airdrop devnet SOL, and write everything into .env.local
pnpm setup:devnet
#   Mint demo USDC to your Phantom wallet too:
#   TEST_WALLETS=<yourPhantomPubkey> pnpm setup:devnet

# 3. Run
pnpm dev
# open http://localhost:3000
```

If the devnet faucet is rate-limited, fund the escrow manually at
<https://faucet.solana.com> using the printed escrow pubkey.

### Environment (`.env.local`)

| Key | Meaning |
| --- | --- |
| `NEXT_PUBLIC_SOLANA_CLUSTER` | `devnet` |
| `PAYMENT_MODE` / `NEXT_PUBLIC_PAYMENT_MODE` | `sol` (default) or `spl` |
| `ESCROW_SECRET_KEY` | base58 escrow secret — **server only, never commit** |
| `NEXT_PUBLIC_ESCROW_PUBKEY` | escrow public key |
| `NEXT_PUBLIC_USDC_MINT` | demo USDC mint (SPL mode) |
| `NEXT_PUBLIC_SOL_PER_USDC` | SOL-mode display rate (default `0.001`) |

`.env.local` is git-ignored. The `ESCROW_SECRET_KEY` is only ever read in API
routes / the setup script — it never reaches the client.

## Screens

- `/` — catalog of Georgian services (cards, price in USDC, Connect Wallet).
- `/service/[id]` — details + **Pay into escrow** (wallet) + **Solana Pay QR** +
  live status and Solscan links. After payment, the guest sees **Confirm
  service & release payment** here.
- `/merchant` — merchant dashboard (read-only): incoming bookings by status and
  payout tx links. Merchants don't self-release — they wait for the guest.
- `/cashout` — guide "How to cash out crypto into GEL".

## Demo script (2 runs)

1. **Happy path (SOL mode):** Connect Phantom (devnet) → open a listing → *Pay
   into escrow* → sign → status becomes **PAID · in escrow** with a Solscan
   link → (as the guest) click *Confirm service & release payment* → status
   **Released** with a payout tx. The merchant sees it update on `/merchant`.
2. **QR path:** On a listing, open the **QR** tab (Solana Pay), pay by scan,
   then hit *verify* to detect the payment via its reference key.

## API (in-memory)

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/bookings` | create a `PENDING` booking (returns a reference) |
| `GET` | `/api/bookings` | list bookings (merchant dashboard) |
| `GET` | `/api/bookings/[id]` | booking + service |
| `POST` | `/api/bookings/[id]/confirm` | mark `PAID_ESCROW` after tx confirms |
| `POST` | `/api/bookings/[id]/cancel` | cancel |
| `POST` | `/api/release` | escrow → merchant payout (server-signed) |

## Notes & limitations

- Devnet only. No persistence — restarting the server clears bookings.
- Custodial escrow is a deliberate hackathon simplification.
- Some wallets render devnet SPL Solana-Pay QRs inconsistently; the **Wallet**
  button is the reliable payment path, QR is the secondary method.

## Roadmap

- Non-custodial PDA escrow (Anchor program) with on-chain release conditions.
- Real USDC + licensed VASP off-ramp integration.
- Dispute resolution & multi-night availability.
