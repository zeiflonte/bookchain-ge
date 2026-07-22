import type { Service } from "@/lib/types";

/**
 * Mock catalog of Georgian small-business services.
 *
 * `merchantWallet` must be VALID base58 Solana pubkeys — Release does
 * `new PublicKey(merchantWallet)` and would throw "Non-base58 character" on a
 * malformed string. Each merchant has its OWN freshly-generated devnet address
 * so the escrow payout is clearly visible on Solscan (not mixed in with a
 * shared/well-known account). To actually control the received funds in a demo,
 * replace one of these with your own Phantom (devnet) pubkey.
 */
export const services: Service[] = [
  {
    id: "kazbegi-guesthouse",
    merchantName: "Sno Valley Guest House",
    merchantWallet: "JA67v76G72njycgPYHn3hmq94Jb4S2b6hgsSh9DhkYkJ",
    category: "guesthouse",
    title: "Guest house in Kazbegi — 1 night, mountain view",
    description:
      "Cozy family-run guest house in Stepantsminda with a view of Mount Kazbek and Gergeti Trinity Church. Breakfast with homemade khachapuri included.",
    priceUsdc: 45,
    city: "Kazbegi",
    image:
      "https://images.unsplash.com/photo-1508672019048-805c876b67e2?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "tbilisi-apartment",
    merchantName: "Old Town Stays",
    merchantWallet: "7GAxCyhAaxLxkCSwj7ZWQNmGe9s5FcMi1qfUGcPTMASh",
    category: "apartment",
    title: "Apartment in Old Tbilisi — 2 nights, balcony",
    description:
      "Bright 1-bedroom apartment on a cobblestone street near Meidan Square and the sulfur baths. Walking distance to Narikala fortress.",
    priceUsdc: 80,
    city: "Tbilisi",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "batumi-car",
    merchantName: "Adjara Auto Rent",
    merchantWallet: "9FauW5i8EZV7mCLa1Wk6y9G7YyodG2iMrBePxWmJakf4",
    category: "car",
    title: "Car rental in Batumi — Toyota, 3 days",
    description:
      "Compact automatic car with unlimited mileage. Perfect for exploring the Black Sea coast and the road up to the mountains. Full insurance included.",
    priceUsdc: 120,
    city: "Batumi",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "kakheti-wine-tour",
    merchantName: "Kakheti Wine Roads",
    merchantWallet: "8XFEURx3CXYdXmFbqndtRAiy1eY5UqdHhSV6oekHvghh",
    category: "guide",
    title: "Wine tour in Kakheti — full day with tastings",
    description:
      "Full-day private tour of Sighnaghi and Telavi with qvevri wine tastings at three family wineries, plus a traditional supra lunch.",
    priceUsdc: 95,
    city: "Kakheti",
    image:
      "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "tbilisi-guide",
    merchantName: "Giorgi — Licensed City Guide",
    merchantWallet: "FQWVBYo7ZB6bN1hiZXuKujWNnRoPhUhwgqWxc2jy3Z68",
    category: "guide",
    title: "Private walking tour of Tbilisi — 3 hours",
    description:
      "Local historian walks you through Old Town, Abanotubani, and the hidden courtyards, ending with a wine bar stop. English & Russian.",
    priceUsdc: 40,
    city: "Tbilisi",
    image:
      "https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "svaneti-trek",
    merchantName: "Mestia Trek Co.",
    merchantWallet: "6nCwJTVPWWrT9rLnTq6MXmgDU4BgZ1AqRp81YDZogDd5",
    category: "service",
    title: "Guided trek Mestia → Ushguli — 4 days",
    description:
      "Iconic Svaneti trek with a certified mountain guide, guest-house nights, and luggage transfer. One of the most beautiful hikes in the Caucasus.",
    priceUsdc: 260,
    city: "Svaneti",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
  },
];

export function getServiceById(id: string): Service | undefined {
  return services.find((s) => s.id === id);
}
