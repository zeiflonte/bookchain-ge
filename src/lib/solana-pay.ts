import {
  ESCROW_PUBKEY,
  PAYMENT_MODE,
  SOL_PER_USDC,
  USDC_MINT,
} from "@/lib/config";

/**
 * Build a Solana Pay transfer request URL.
 * Docs: https://docs.solanapay.com/spec#transfer-request
 *
 * SOL mode:  solana:<escrow>?amount=<sol>&reference=<ref>&label=...&message=...
 * SPL mode:  solana:<escrow>?amount=<usdc>&spl-token=<mint>&reference=<ref>...
 */
export function buildSolanaPayUrl(params: {
  priceUsdc: number;
  reference: string;
  label?: string;
  message?: string;
}): string {
  const { priceUsdc, reference } = params;
  const label = params.label ?? "BookChain GE";
  const message =
    params.message ?? "Escrow payment for your booking (devnet demo)";

  const search = new URLSearchParams();

  if (PAYMENT_MODE === "sol") {
    search.set("amount", (priceUsdc * SOL_PER_USDC).toString());
  } else {
    search.set("amount", priceUsdc.toString());
    if (USDC_MINT) search.set("spl-token", USDC_MINT);
  }

  search.set("reference", reference);
  search.set("label", label);
  search.set("message", message);

  return `solana:${ESCROW_PUBKEY}?${search.toString()}`;
}
