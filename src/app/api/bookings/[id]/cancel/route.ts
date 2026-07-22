import { NextResponse } from "next/server";
import { getBooking, updateBooking } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const booking = getBooking(id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  if (booking.status === "RELEASED") {
    return NextResponse.json(
      { error: "Cannot cancel a released booking" },
      { status: 409 }
    );
  }
  const updated = updateBooking(id, { status: "CANCELLED" });
  return NextResponse.json({ booking: updated });
}
