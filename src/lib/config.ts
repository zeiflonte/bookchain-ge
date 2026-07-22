import { clusterApiUrl, type Cluster } from "@solana/web3.js";

export const CLUSTER: Cluster =
  (process.env.NEXT_PUBLIC_SOLANA_CLUSTER as Cluster) || "devnet";

export const RPC_ENDPOINT = clusterApiUrl(CLUSTER);

export type PaymentMode = "sol" | "spl";

export const PAYMENT_MODE: PaymentMode =
  (process.env.NEXT_PUBLIC_PAYMENT_MODE as PaymentMode) || "sol";

export const ESCROW_PUBKEY = process.env.NEXT_PUBLIC_ESCROW_PUBKEY || "";

export const USDC_MINT = process.env.NEXT_PUBLIC_USDC_MINT || "";

/** Demo mint uses 6 decimals, like real USDC. */
export const USDC_DECIMALS = 6;

/** In SOL mode, how many SOL a single "USDC (demo)" unit maps to. */
export const SOL_PER_USDC = Number(
  process.env.NEXT_PUBLIC_SOL_PER_USDC || "0.0001"
);

export function solscanTx(sig: string) {
  return `https://solscan.io/tx/${sig}?cluster=${CLUSTER}`;
}

export function solscanAddress(address: string) {
  return `https://solscan.io/account/${address}?cluster=${CLUSTER}`;
}

/** Amount (in the payment unit) actually transferred on-chain for a booking. */
export function paymentAmount(priceUsdc: number): {
  amount: number;
  unit: string;
} {
  if (PAYMENT_MODE === "sol") {
    // Round to SOL's max precision (9 decimals / lamports) to avoid
    // floating-point artifacts like 0.0045000000000000005.
    const amount = Math.round(priceUsdc * SOL_PER_USDC * 1e9) / 1e9;
    return { amount, unit: "SOL" };
  }
  return { amount: priceUsdc, unit: "USDC" };
}
