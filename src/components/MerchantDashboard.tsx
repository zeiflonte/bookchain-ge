"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw, Store } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge, TxLink } from "@/components/BookingStatus";
import { formatUsdc, shortAddress } from "@/lib/utils";
import { paymentAmount } from "@/lib/config";
import type { Booking, Service } from "@/lib/types";

type BookingWithService = Booking & { service: Service | null };

export function MerchantDashboard() {
  const [bookings, setBookings] = useState<BookingWithService[]>([]);
  const [loading, setLoading] = useState(true);
  const [releasing, setReleasing] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/bookings", { cache: "no-store" });
      const data = await res.json();
      setBookings(data.bookings ?? []);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  const release = useCallback(
    async (bookingId: string) => {
      setReleasing(bookingId);
      toast.loading("Releasing funds to merchant…", { id: "rel" });
      try {
        const res = await fetch("/api/release", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookingId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Release failed");
        toast.success("Released to merchant wallet!", { id: "rel" });
        await load();
      } catch (err: any) {
        toast.error(err?.message || "Release failed", { id: "rel" });
      } finally {
        setReleasing(null);
      }
    },
    [load]
  );

  const active = bookings.filter((b) => b.status !== "PENDING");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Store className="h-6 w-6 text-primary" /> Merchant dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Confirm the service, then release escrowed funds to your wallet.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load}>
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading bookings…
        </div>
      ) : active.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            No bookings yet. Create one from the{" "}
            <a href="/" className="text-primary hover:underline">
              listings
            </a>{" "}
            and pay into escrow to see it here.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {active.map((b) => {
            const pay = paymentAmount(b.amountUsdc);
            return (
              <Card key={b.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-base">
                        {b.service?.title ?? b.serviceId}
                      </CardTitle>
                      <CardDescription>
                        {b.service?.merchantName} · {b.service?.city} · booking{" "}
                        {b.id}
                      </CardDescription>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-muted-foreground">
                      Amount:{" "}
                      <span className="font-semibold text-foreground">
                        {formatUsdc(b.amountUsdc)} USDC
                      </span>{" "}
                      ({pay.amount} {pay.unit})
                    </span>
                    {b.guestWallet && (
                      <span className="text-muted-foreground">
                        Guest: {shortAddress(b.guestWallet, 4)}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1">
                    <TxLink label="Escrow tx" sig={b.escrowTxSig} />
                    <TxLink label="Release tx" sig={b.releaseTxSig} />
                  </div>

                  {b.status === "PAID_ESCROW" && (
                    <>
                      <Separator />
                      <Button
                        className="w-full"
                        disabled={releasing === b.id}
                        onClick={() => release(b.id)}
                      >
                        {releasing === b.id && (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        Confirm & release payout
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
