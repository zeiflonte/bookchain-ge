"use client";

import {
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import {
  createAssociatedTokenAccountInstruction,
  createTransferCheckedInstruction,
  getAssociatedTokenAddress,
} from "@solana/spl-token";
import {
  ESCROW_PUBKEY,
  PAYMENT_MODE,
  SOL_PER_USDC,
  USDC_DECIMALS,
  USDC_MINT,
} from "@/lib/config";

/**
 * Build the guest -> escrow payment transaction.
 * The wallet adapter will sign & send it. Works for both SOL and SPL modes.
 * Adds `reference` as a read-only key so Solana Pay can track the tx.
 */
export async function buildEscrowFundingTx(params: {
  connection: Connection;
  guest: PublicKey;
  priceUsdc: number;
  reference: PublicKey;
}): Promise<Transaction> {
  const { connection, guest, priceUsdc, reference } = params;

  if (!ESCROW_PUBKEY) {
    throw new Error(
      "Escrow is not configured. Run `pnpm setup:devnet` and fill NEXT_PUBLIC_ESCROW_PUBKEY."
    );
  }
  const escrow = new PublicKey(ESCROW_PUBKEY);

  const tx = new Transaction();

  if (PAYMENT_MODE === "sol") {
    const lamports = Math.round(priceUsdc * SOL_PER_USDC * LAMPORTS_PER_SOL);
    const ix = SystemProgram.transfer({
      fromPubkey: guest,
      toPubkey: escrow,
      lamports,
    });
    // Attach reference for Solana Pay tracking.
    ix.keys.push({ pubkey: reference, isSigner: false, isWritable: false });
    tx.add(ix);
  } else {
    if (!USDC_MINT) {
      throw new Error(
        "SPL mode selected but NEXT_PUBLIC_USDC_MINT is empty. Run `pnpm setup:devnet`."
      );
    }
    const mint = new PublicKey(USDC_MINT);
    const guestAta = await getAssociatedTokenAddress(mint, guest);
    const escrowAta = await getAssociatedTokenAddress(mint, escrow);

    // Create escrow ATA if it does not exist yet (guest pays the rent).
    const escrowAtaInfo = await connection.getAccountInfo(escrowAta);
    if (!escrowAtaInfo) {
      tx.add(
        createAssociatedTokenAccountInstruction(
          guest,
          escrowAta,
          escrow,
          mint
        )
      );
    }

    const amount = BigInt(Math.round(priceUsdc * 10 ** USDC_DECIMALS));
    const ix = createTransferCheckedInstruction(
      guestAta,
      mint,
      escrowAta,
      guest,
      amount,
      USDC_DECIMALS
    );
    ix.keys.push({ pubkey: reference, isSigner: false, isWritable: false });
    tx.add(ix);
  }

  const { blockhash } = await connection.getLatestBlockhash("confirmed");
  tx.recentBlockhash = blockhash;
  tx.feePayer = guest;
  return tx;
}
