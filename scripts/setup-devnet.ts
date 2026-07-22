/**
 * BookChain GE — devnet setup.
 *
 * Run with:  pnpm setup:devnet
 *
 * What it does (in order, network-resilient):
 *  1. Loads (or generates) the custodial escrow keypair.
 *  2. Writes the escrow keys into .env.local IMMEDIATELY (offline — always
 *     works, even with no internet / rate-limited faucet).
 *  3. Best-effort: airdrops devnet SOL to the escrow (for fees + SOL payouts).
 *  4. Best-effort: creates a demo "USDC" SPL mint (6 decimals) and mints demo
 *     USDC to the escrow + any TEST_WALLETS you pass; writes the mint address.
 *
 * Env you can set before running (all optional):
 *  ESCROW_SECRET_KEY   reuse an existing escrow keypair (base58)
 *  TEST_WALLETS        comma-separated pubkeys to mint demo USDC to (SPL mode)
 *  SKIP_SPL=1          only do SOL setup (skip creating a mint)
 */
import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  clusterApiUrl,
} from "@solana/web3.js";
import {
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
} from "@solana/spl-token";
import bs58 from "bs58";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const ENV_PATH = resolve(process.cwd(), ".env.local");
const DECIMALS = 6;

function loadEnvFile(): Record<string, string> {
  const env: Record<string, string> = {};
  if (existsSync(ENV_PATH)) {
    for (const line of readFileSync(ENV_PATH, "utf8").split("\n")) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m) env[m[1]] = m[2];
    }
  }
  return env;
}

function writeEnvFile(updates: Record<string, string>) {
  const current = existsSync(ENV_PATH) ? readFileSync(ENV_PATH, "utf8") : "";
  const lines = current ? current.split("\n") : [];
  const seen = new Set<string>();
  const out = lines.map((line) => {
    const m = line.match(/^([A-Z0-9_]+)=/);
    if (m && updates[m[1]] !== undefined) {
      seen.add(m[1]);
      return `${m[1]}=${updates[m[1]]}`;
    }
    return line;
  });
  for (const [k, v] of Object.entries(updates)) {
    if (!seen.has(k)) out.push(`${k}=${v}`);
  }
  writeFileSync(ENV_PATH, out.join("\n"));
}

async function airdrop(connection: Connection, pubkey: PublicKey, sol: number) {
  try {
    const sig = await connection.requestAirdrop(pubkey, sol * LAMPORTS_PER_SOL);
    const bh = await connection.getLatestBlockhash();
    await connection.confirmTransaction({ signature: sig, ...bh });
    console.log(`  ok: airdropped ${sol} SOL to ${pubkey.toBase58()}`);
  } catch (e: any) {
    console.warn(
      `  warn: airdrop failed (${e?.message || e}). Faucet may be rate-limited.\n` +
        `    Fund manually (or send SOL from Phantom) to:\n` +
        `    ${pubkey.toBase58()}\n` +
        `    Faucet: https://faucet.solana.com/?address=${pubkey.toBase58()}`
    );
  }
}

async function main() {
  const fileEnv = loadEnvFile();

  // 1. Escrow keypair (offline).
  const existingSecret =
    process.env.ESCROW_SECRET_KEY || fileEnv.ESCROW_SECRET_KEY;
  const escrow =
    existingSecret && existingSecret.length > 0
      ? Keypair.fromSecretKey(bs58.decode(existingSecret.trim()))
      : Keypair.generate();
  const escrowSecret = bs58.encode(escrow.secretKey);
  console.log("Escrow account:", escrow.publicKey.toBase58());

  // 2. Write escrow keys to .env.local NOW — before any network calls — so the
  //    app is never left "not configured" even if the faucet/RPC is down.
  writeEnvFile({
    NEXT_PUBLIC_SOLANA_CLUSTER: "devnet",
    ESCROW_SECRET_KEY: escrowSecret,
    NEXT_PUBLIC_ESCROW_PUBKEY: escrow.publicKey.toBase58(),
  });
  console.log("  ok: wrote escrow keys to .env.local");

  // 3. Best-effort airdrop.
  const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
  try {
    const bal = await connection.getBalance(escrow.publicKey);
    console.log(`  escrow balance: ${bal / LAMPORTS_PER_SOL} SOL`);
    if (bal < 0.05 * LAMPORTS_PER_SOL) {
      console.log("  airdropping devnet SOL to escrow (fees + payouts)…");
      await airdrop(connection, escrow.publicKey, 1);
    }
  } catch (e: any) {
    console.warn(`  warn: could not check/airdrop balance (${e?.message || e})`);
  }

  // 4. Best-effort SPL demo mint.
  if (process.env.SKIP_SPL !== "1") {
    try {
      console.log("\nCreating demo USDC SPL mint (6 decimals)…");
      const mint = await createMint(
        connection,
        escrow,
        escrow.publicKey,
        null,
        DECIMALS
      );
      console.log("  ok: demo USDC mint:", mint.toBase58());
      writeEnvFile({ NEXT_PUBLIC_USDC_MINT: mint.toBase58() });

      const escrowAta = await getOrCreateAssociatedTokenAccount(
        connection,
        escrow,
        mint,
        escrow.publicKey
      );
      await mintTo(
        connection,
        escrow,
        mint,
        escrowAta.address,
        escrow,
        1_000 * 10 ** DECIMALS
      );
      console.log("  ok: minted 1,000 demo USDC to escrow");

      const testWallets = (process.env.TEST_WALLETS || "")
        .split(",")
        .map((w) => w.trim())
        .filter(Boolean);
      for (const w of testWallets) {
        try {
          const owner = new PublicKey(w);
          const ata = await getOrCreateAssociatedTokenAccount(
            connection,
            escrow,
            mint,
            owner
          );
          await mintTo(
            connection,
            escrow,
            mint,
            ata.address,
            escrow,
            500 * 10 ** DECIMALS
          );
          console.log(`  ok: minted 500 demo USDC to ${w}`);
        } catch (e: any) {
          console.warn(`  warn: could not mint to ${w}: ${e?.message || e}`);
        }
      }
    } catch (e: any) {
      console.warn(
        `  warn: SPL mint setup failed (${e?.message || e}). SOL mode still works.`
      );
    }
  }

  console.log("\nDone. Current escrow config in .env.local:");
  console.log(`  NEXT_PUBLIC_ESCROW_PUBKEY=${escrow.publicKey.toBase58()}`);
  console.log(
    "\nIf the escrow has 0 SOL, send a little devnet SOL to the pubkey above\n" +
      "from Phantom (guest payments also fund it). Then: pnpm dev is ready."
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
