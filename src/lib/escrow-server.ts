import "server-only";

import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  LAMPORTS_PER_SOL,
  sendAndConfirmTransaction,
} from "@solana/web3.js";
import {
  getOrCreateAssociatedTokenAccount,
  createTransferCheckedInstruction,
} from "@solana/spl-token";
import bs58 from "bs58";
import {
  PAYMENT_MODE,
  RPC_ENDPOINT,
  SOL_PER_USDC,
  USDC_DECIMALS,
  USDC_MINT,
} from "@/lib/config";

export function getConnection() {
  return new Connection(RPC_ENDPOINT, "confirmed");
}

/** Load the custodial escrow keypair from a base58 secret. Server only. */
export function getEscrowKeypair(): Keypair {
  const secret = process.env.ESCROW_SECRET_KEY;
  if (!secret) {
    throw new Error(
      "ESCROW_SECRET_KEY is not set. Run `pnpm setup:devnet` to generate the escrow keypair."
    );
  }
  return Keypair.fromSecretKey(bs58.decode(secret.trim()));
}

/**
 * Release funds from the custodial escrow account to the merchant wallet.
 * Returns the confirmed transaction signature.
 */
export async function releaseToMerchant(params: {
  merchantWallet: string;
  priceUsdc: number;
}): Promise<string> {
  const { merchantWallet, priceUsdc } = params;
  const connection = getConnection();
  const escrow = getEscrowKeypair();
  const merchant = new PublicKey(merchantWallet);

  if (PAYMENT_MODE === "sol") {
    const lamports = Math.round(priceUsdc * SOL_PER_USDC * LAMPORTS_PER_SOL);
    const tx = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: escrow.publicKey,
        toPubkey: merchant,
        lamports,
      })
    );
    const sig = await sendAndConfirmTransaction(connection, tx, [escrow], {
      commitment: "confirmed",
    });
    return sig;
  }

  // SPL mode
  if (!USDC_MINT) {
    throw new Error("SPL mode selected but NEXT_PUBLIC_USDC_MINT is empty.");
  }
  const mint = new PublicKey(USDC_MINT);

  // Escrow ATA is the source (escrow pays fees + rent as payer).
  const escrowAta = await getOrCreateAssociatedTokenAccount(
    connection,
    escrow,
    mint,
    escrow.publicKey
  );
  const merchantAta = await getOrCreateAssociatedTokenAccount(
    connection,
    escrow,
    mint,
    merchant
  );

  const amount = BigInt(Math.round(priceUsdc * 10 ** USDC_DECIMALS));
  const tx = new Transaction().add(
    createTransferCheckedInstruction(
      escrowAta.address,
      mint,
      merchantAta.address,
      escrow.publicKey,
      amount,
      USDC_DECIMALS
    )
  );
  const sig = await sendAndConfirmTransaction(connection, tx, [escrow], {
    commitment: "confirmed",
  });
  return sig;
}
