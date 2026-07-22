"use client";

import { useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { Loader2, QrCode, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookingStatusBlock } from "@/components/BookingStatus";
import { buildEscrowFundingTx } from "@/lib/solana-client";
import { buildSolanaPayUrl } from "@/lib/solana-pay";
import {
  ESCROW_PUBKEY,
  PAYMENT_MODE,
  paymentAmount,
  solscanAddress,
} from "@/lib/config";
import { formatUsdc, shortAddress } from "@/lib/utils";
import type { Booking, Service } from "@/lib/types";

export function PayPanel({ service }: { service: Service }) {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();
  const { setVisible } = useWalletModal();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [creating, setCreating] = useState(false);
  const [paying, setPaying] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [releasing, setReleasing] = useState(false);

  const pay = paymentAmount(service.priceUsdc);

  // Restore an existing booking on mount (survives page reloads), or create a
  // fresh PENDING one. Keeps the Release button after a refresh.
  useEffect(() => {
    let active = true;
    const storageKey = `bookchain:booking:${service.id}`;

    const createNew = async () => {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId: service.id }),
      });
      const data = await res.json();
      if (active && data.booking) {
        setBooking(data.booking);
        try {
          localStorage.setItem(storageKey, data.booking.id);
        } catch {
          /* ignore */
        }
      }
    };

    (async () => {
      setCreating(true);
      try {
        let storedId: string | null = null;
        try {
          storedId = localStorage.getItem(storageKey);
        } catch {
          /* ignore */
        }

        if (storedId) {
          const res = await fetch(`/api/bookings/${storedId}`);
          if (res.ok) {
            const data = await res.json();
            const st = data.booking?.status;
            // Reuse while still in flight (keeps the Release button on reload).
            // If already RELEASED/CANCELLED (or gone), start a fresh booking so
            // the demo can be repeated.
            if (active && (st === "PENDING" || st === "PAID_ESCROW")) {
              setBooking(data.booking);
              return;
            }
          }
        }
        await createNew();
      } catch {
        /* ignore */
      } finally {
        if (active) setCreating(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [service.id]);

  const refreshBooking = useCallback(async (id: string) => {
    const res = await fetch(`/api/bookings/${id}`);
    const data = await res.json();
    if (data.booking) setBooking(data.booking);
  }, []);

  const confirmPaid = useCallback(
    async (id: string, sig: string) => {
      await fetch(`/api/bookings/${id}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          escrowTxSig: sig,
          guestWallet: publicKey?.toBase58(),
        }),
      });
      await refreshBooking(id);
    },
    [publicKey, refreshBooking]
  );

  const payWithWallet = useCallback(async () => {
    if (!publicKey || !booking) {
      toast.error("Connect your wallet first (Phantom · devnet).");
      return;
    }
    if (!ESCROW_PUBKEY) {
      toast.error("Escrow not configured. Run `pnpm setup:devnet`.");
      return;
    }
    setPaying(true);
    try {
      // Preflight 1: check the guest has enough SOL for the transfer + fees, so
      // we can show a clear message instead of a cryptic wallet error.
      const balance = await connection.getBalance(publicKey);
      if (PAYMENT_MODE === "sol") {
        const needed = Math.round(pay.amount * LAMPORTS_PER_SOL) + 5000; // + fee buffer
        if (balance < needed) {
          throw new Error(
            `Not enough devnet SOL. You have ${(
              balance / LAMPORTS_PER_SOL
            ).toFixed(4)} SOL but need ~${(needed / LAMPORTS_PER_SOL).toFixed(
              4
            )}. Airdrop devnet SOL to your wallet and make sure Phantom is on Devnet.`
          );
        }
      } else if (balance < 5000) {
        throw new Error(
          "Your wallet has ~0 SOL for fees. Airdrop a little devnet SOL and ensure Phantom is on Devnet."
        );
      }

      const tx = await buildEscrowFundingTx({
        connection,
        guest: publicKey,
        priceUsdc: service.priceUsdc,
        reference: new PublicKey(booking.reference),
      });

      // Preflight 2: simulate locally to surface the REAL reason (Phantom often
      // masks it as "Unexpected error").
      const sim = await connection.simulateTransaction(tx);
      if (sim.value.err) {
        const logs = sim.value.logs?.join("\n") ?? "";
        console.error("Simulation failed", sim.value.err, logs);
        throw new Error(
          `Transaction would fail: ${JSON.stringify(sim.value.err)}. ` +
            `Check that Phantom is on Devnet and has enough SOL.`
        );
      }

      const sig = await sendTransaction(tx, connection);
      toast.loading("Confirming transaction…", { id: "pay" });
      const latest = await connection.getLatestBlockhash("confirmed");
      await connection.confirmTransaction(
        { signature: sig, ...latest },
        "confirmed"
      );
      await confirmPaid(booking.id, sig);
      toast.success("Paid into escrow!", { id: "pay" });
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Payment failed", { id: "pay" });
    } finally {
      setPaying(false);
    }
  }, [
    booking,
    confirmPaid,
    connection,
    pay.amount,
    publicKey,
    sendTransaction,
    service.priceUsdc,
  ]);

  // Verify a scan-to-pay (Solana Pay QR) transaction via the reference key.
  const verifyQrPayment = useCallback(async () => {
    if (!booking) return;
    setVerifying(true);
    try {
      const ref = new PublicKey(booking.reference);
      const sigs = await connection.getSignaturesForAddress(ref, { limit: 1 });
      if (sigs.length === 0) {
        toast.error("No payment found yet for this QR. Try again in a moment.");
        return;
      }
      await confirmPaid(booking.id, sigs[0].signature);
      toast.success("QR payment detected & confirmed!");
    } catch (err: any) {
      toast.error(err?.message || "Verification failed");
    } finally {
      setVerifying(false);
    }
  }, [booking, confirmPaid, connection]);

  // Classic escrow: the GUEST confirms the service was delivered, which
  // releases the escrowed funds to the merchant.
  const releaseByGuest = useCallback(async () => {
    if (!booking) return;
    setReleasing(true);
    toast.loading("Releasing funds to the merchant…", { id: "rel" });
    try {
      const res = await fetch("/api/release", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: booking.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Release failed");
      setBooking(data.booking);
      toast.success("Service confirmed — funds released to the merchant!", {
        id: "rel",
      });
    } catch (err: any) {
      toast.error(err?.message || "Release failed", { id: "rel" });
    } finally {
      setReleasing(false);
    }
  }, [booking]);

  const paid = booking?.status === "PAID_ESCROW" || booking?.status === "RELEASED";
  const solanaPayUrl = booking
    ? buildSolanaPayUrl({
        priceUsdc: service.priceUsdc,
        reference: booking.reference,
        message: `BookChain: ${service.title}`,
      })
    : "";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          Pay into escrow
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">Amount</span>
          <div className="text-right">
            <div className="text-2xl font-bold">
              {formatUsdc(service.priceUsdc)} USDC
            </div>
            <div className="text-xs text-muted-foreground">
              on-chain: {pay.amount} {pay.unit} ({PAYMENT_MODE.toUpperCase()}{" "}
              mode)
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
          Funds go to the platform{" "}
          {ESCROW_PUBKEY ? (
            <a
              href={solscanAddress(ESCROW_PUBKEY)}
              target="_blank"
              rel="noreferrer"
              className="text-primary hover:underline"
            >
              escrow account ({shortAddress(ESCROW_PUBKEY)})
            </a>
          ) : (
            <span className="text-destructive">escrow (not configured)</span>
          )}{" "}
          and are released to the merchant only after confirmation.
        </div>

        <Separator />

        {paid ? (
          <div className="space-y-4">
            <BookingStatusBlock
              status={booking!.status}
              escrowTxSig={booking!.escrowTxSig}
              releaseTxSig={booking!.releaseTxSig}
            />
            {booking!.status === "PAID_ESCROW" && (
              <>
                <Separator />
                <p className="text-xs text-muted-foreground">
                  Service delivered as promised? Confirm to release the escrowed
                  funds to the merchant.
                </p>
                <Button
                  className="w-full"
                  size="lg"
                  disabled={releasing}
                  onClick={releaseByGuest}
                >
                  {releasing && <Loader2 className="h-4 w-4 animate-spin" />}
                  Confirm service &amp; release payment
                </Button>
              </>
            )}
          </div>
        ) : (
          <Tabs defaultValue="wallet">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="wallet">Wallet</TabsTrigger>
              <TabsTrigger value="qr">
                <QrCode className="mr-1 h-4 w-4" /> QR
              </TabsTrigger>
            </TabsList>

            <TabsContent value="wallet" className="pt-2">
              <Button
                className="w-full"
                size="lg"
                disabled={paying || (connected && (creating || !booking))}
                onClick={
                  connected ? payWithWallet : () => setVisible(true)
                }
              >
                {paying && <Loader2 className="h-4 w-4 animate-spin" />}
                {connected
                  ? `Pay ${pay.amount} ${pay.unit} into escrow`
                  : "Connect wallet to pay"}
              </Button>
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Signs a transfer from your wallet to the escrow account.
              </p>
            </TabsContent>

            <TabsContent value="qr" className="pt-2">
              <div className="flex flex-col items-center gap-3">
                {solanaPayUrl ? (
                  <div className="rounded-lg bg-white p-3">
                    <QRCodeSVG value={solanaPayUrl} size={180} />
                  </div>
                ) : (
                  <Loader2 className="h-6 w-6 animate-spin" />
                )}
                <p className="text-center text-xs text-muted-foreground">
                  Scan with a Solana Pay wallet, then verify below. (Some
                  wallets render devnet SPL QRs inconsistently — the Wallet tab
                  is the reliable path.)
                </p>
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={verifying || !booking}
                  onClick={verifyQrPayment}
                >
                  {verifying && <Loader2 className="h-4 w-4 animate-spin" />}
                  I&apos;ve paid — verify QR payment
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}
