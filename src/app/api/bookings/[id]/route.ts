import { NextResponse } from "next/server";
import { getBooking } from "@/lib/store";
import { getServiceById } from "@/data/merchants";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const booking = getBooking(id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  return NextResponse.json({
    booking: {
      ...booking,
      service: getServiceById(booking.serviceId) ?? null,
    },
  });
}
