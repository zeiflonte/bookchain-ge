import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createBooking, listBookings } from "@/lib/store";
import { getServiceById, services } from "@/data/merchants";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  serviceId: z.string().min(1),
  guestWallet: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const service = getServiceById(parsed.data.serviceId);
  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const booking = createBooking({
    serviceId: service.id,
    amountUsdc: service.priceUsdc,
    guestWallet: parsed.data.guestWallet,
  });

  return NextResponse.json({ booking }, { status: 201 });
}

export async function GET() {
  const bookings = listBookings().map((b) => ({
    ...b,
    service: services.find((s) => s.id === b.serviceId) ?? null,
  }));
  return NextResponse.json({ bookings });
}
