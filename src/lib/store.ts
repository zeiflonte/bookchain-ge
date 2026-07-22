import { Keypair } from "@solana/web3.js";
import type { Booking, BookingStatus } from "@/lib/types";

/**
 * In-memory booking store (no DB). Persisted on globalThis so it survives
 * Next.js dev hot-reloads within a single server process.
 */
const globalForStore = globalThis as unknown as {
  __bookchainBookings?: Map<string, Booking>;
};

const bookings: Map<string, Booking> =
  globalForStore.__bookchainBookings ?? new Map<string, Booking>();

if (!globalForStore.__bookchainBookings) {
  globalForStore.__bookchainBookings = bookings;
}

function genId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now()
    .toString(36)
    .slice(-4)}`;
}

export function createBooking(params: {
  serviceId: string;
  amountUsdc: number;
  guestWallet?: string;
}): Booking {
  const booking: Booking = {
    id: genId("bk"),
    serviceId: params.serviceId,
    amountUsdc: params.amountUsdc,
    guestWallet: params.guestWallet,
    status: "PENDING",
    reference: Keypair.generate().publicKey.toBase58(),
    createdAt: Date.now(),
  };
  bookings.set(booking.id, booking);
  return booking;
}

export function getBooking(id: string): Booking | undefined {
  return bookings.get(id);
}

export function listBookings(): Booking[] {
  return Array.from(bookings.values()).sort(
    (a, b) => b.createdAt - a.createdAt
  );
}

export function listBookingsByService(serviceIds: string[]): Booking[] {
  const set = new Set(serviceIds);
  return listBookings().filter((b) => set.has(b.serviceId));
}

export function updateBooking(
  id: string,
  patch: Partial<Omit<Booking, "id" | "createdAt">>
): Booking | undefined {
  const existing = bookings.get(id);
  if (!existing) return undefined;
  const updated = { ...existing, ...patch };
  bookings.set(id, updated);
  return updated;
}

export function setStatus(
  id: string,
  status: BookingStatus
): Booking | undefined {
  return updateBooking(id, { status });
}
