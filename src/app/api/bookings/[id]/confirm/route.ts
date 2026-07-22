import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getBooking, updateBooking } from "@/lib/store";

export const dynamic = "force-dynamic";

const schema = z.object({
  escrowTxSig: z.string().min(1),
  guestWallet: z.string().optional(),
});

/**
 * Called by the guest client after the wallet confirms the escrow-funding tx.
 * Marks the booking PAID_ESCROW and stores the signature.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const booking = getBooking(id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const updated = updateBooking(id, {
    status: "PAID_ESCROW",
    escrowTxSig: parsed.data.escrowTxSig,
    guestWallet: parsed.data.guestWallet ?? booking.guestWallet,
  });

  return NextResponse.json({ booking: updated });
}
