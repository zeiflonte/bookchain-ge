export type Category =
  | "guesthouse"
  | "car"
  | "apartment"
  | "guide"
  | "service";

export interface Service {
  id: string;
  merchantName: string;
  merchantWallet: string; // devnet pubkey of the merchant
  category: Category;
  title: string; // e.g. "Guest house in Kazbegi, 1 night"
  description: string;
  priceUsdc: number; // price in "USDC (demo)"
  city: string;
  image?: string;
}

export type BookingStatus =
  | "PENDING"
  | "PAID_ESCROW"
  | "RELEASED"
  | "CANCELLED";

export interface Booking {
  id: string;
  serviceId: string;
  amountUsdc: number;
  guestWallet?: string;
  status: BookingStatus;
  escrowTxSig?: string; // tx that funded escrow
  releaseTxSig?: string; // tx that paid the merchant
  reference: string; // Solana Pay reference pubkey (base58)
  createdAt: number;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  guesthouse: "Guest house",
  car: "Car rental",
  apartment: "Apartment",
  guide: "Guide",
  service: "Service",
};
