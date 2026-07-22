import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getBooking, updateBooking } from "@/lib/store";
import { getServiceById } from "@/data/merchants";
import { releaseToMerchant } from "@/lib/escrow-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const schema = z.object({ bookingId: z.string().min(1) });

/**
 * Merchant clicks "Release" → the custodial escrow keypair (server-side)
 * signs and sends the payout to the merchant wallet.
 */
export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const booking = getBooking(parsed.data.bookingId);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  if (booking.status !== "PAID_ESCROW") {
    return NextResponse.json(
      { error: `Cannot release a booking in status ${booking.status}` },
      { status: 409 }
    );
  }

  const service = getServiceById(booking.serviceId);
  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  try {
    const sig = await releaseToMerchant({
      merchantWallet: service.merchantWallet,
      priceUsdc: booking.amountUsdc,
    });
    const updated = updateBooking(booking.id, {
      status: "RELEASED",
      releaseTxSig: sig,
    });
    return NextResponse.json({ booking: updated, signature: sig });
  } catch (err: any) {
    console.error("Release failed:", err);
    return NextResponse.json(
      { error: err?.message || "Release failed" },
      { status: 500 }
    );
  }
}
