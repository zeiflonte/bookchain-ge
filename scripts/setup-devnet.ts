/**
 * BookChain GE — devnet setup.
 *
 * Run with:  pnpm setup:devnet
 *
 * What it does:
 *  1. Loads (or generates) the custodial escrow keypair.
 *  2. Airdrops SOL to the escrow (for fees + SOL-mode payouts).
 *  3. (Optional) Creates a demo "USDC" SPL mint (6 decimals) and mints demo
 *     USDC to the escrow + any TEST_WALLETS you pass.
 *  4. Writes the resulting values into .env.local.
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
    const sig = await connection.requestAirdrop(
      pubkey,
      sol * LAMPORTS_PER_SOL
    );
    const bh = await connection.getLatestBlockhash();
    await connection.confirmTransaction({ signature: sig, ...bh });
    console.log(`  ✔ airdropped ${sol} SOL to ${pubkey.toBase58()}`);
  } catch (e: any) {
    console.warn(
      `  ⚠ airdrop failed (${e?.message || e}). Devnet faucet may be rate-limited.\n` +
        `    Fund manually: https://faucet.solana.com/?address=${pubkey.toBase58()}`
    );
  }
}

async function main() {
  const fileEnv = loadEnvFile();
  const connection = new Connection(clusterApiUrl("devnet"), "confirmed");

  // 1. Escrow keypair
  const existingSecret = process.env.ESCROW_SECRET_KEY || fileEnv.ESCROW_SECRET_KEY;
  const escrow =
    existingSecret && existingSecret.length > 0
      ? Keypair.fromSecretKey(bs58.decode(existingSecret.trim()))
      : Keypair.generate();
  const escrowSecret = bs58.encode(escrow.secretKey);

  console.log("Escrow account:", escrow.publicKey.toBase58());

  // 2. Airdrop SOL to escrow
  console.log("\nAirdropping SOL to escrow (fees + SOL-mode payouts)…");
  const bal = await connection.getBalance(escrow.publicKey);
  if (bal < 1 * LAMPORTS_PER_SOL) {
    await airdrop(connection, escrow.publicKey, 2);
  } else {
    console.log(`  escrow already has ${bal / LAMPORTS_PER_SOL} SOL`);
  }

  const updates: Record<string, string> = {
    NEXT_PUBLIC_SOLANA_CLUSTER: "devnet",
    ESCROW_SECRET_KEY: escrowSecret,
    NEXT_PUBLIC_ESCROW_PUBKEY: escrow.publicKey.toBase58(),
  };

  // 3. SPL demo mint (optional)
  if (process.env.SKIP_SPL !== "1") {
    try {
      console.log("\nCreating demo USDC SPL mint (6 decimals)…");
      const mint = await createMint(
        connection,
        escrow, // payer
        escrow.publicKey, // mint authority
        null, // freeze authority
        DECIMALS
      );
      console.log("  ✔ demo USDC mint:", mint.toBase58());
      updates.NEXT_PUBLIC_USDC_MINT = mint.toBase58();

      // Mint some demo USDC to the escrow itself (handy for testing).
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
      console.log("  ✔ minted 1,000 demo USDC to escrow");

      // Mint to test wallets so guests have something to pay with.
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
          console.log(`  ✔ minted 500 demo USDC to ${w}`);
        } catch (e: any) {
          console.warn(`  ⚠ could not mint to ${w}: ${e?.message || e}`);
        }
      }
    } catch (e: any) {
      console.warn(
        `  ⚠ SPL mint setup failed (${e?.message || e}). You can still use SOL mode.`
      );
    }
  }

  // 4. Persist to .env.local
  writeEnvFile(updates);

  console.log("\n✅ Done. Wrote values to .env.local:\n");
  for (const [k, v] of Object.entries(updates)) {
    const shown =
      k === "ESCROW_SECRET_KEY" ? `${v.slice(0, 6)}…(hidden)` : v;
    console.log(`  ${k}=${shown}`);
  }
  console.log(
    "\nPayment mode is controlled by PAYMENT_MODE / NEXT_PUBLIC_PAYMENT_MODE " +
      "(sol | spl) in .env.local.\nNow run:  pnpm dev"
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
