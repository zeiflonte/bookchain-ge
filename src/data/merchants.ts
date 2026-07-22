import type { Service } from "@/lib/types";

/**
 * Mock catalog of Georgian small-business services.
 * `merchantWallet` are placeholder devnet pubkeys — in a real demo you would
 * replace these with merchant wallets you control (or generate them via
 * `pnpm setup:devnet`). For the custodial escrow demo, Release pays out to
 * whatever address is set here.
 */
export const services: Service[] = [
  {
    id: "kazbegi-guesthouse",
    merchantName: "Sno Valley Guest House",
    merchantWallet: "6dNVR5j7v9J6b1F3Qp8m2yqvJt2c9r7wV1qZ4nAeDXyz",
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
    merchantWallet: "8f2Kq3wXe4Rt6Yu7Io9Pa1Sd2Fg3Hj4Kl5Zx6Cv7Bn8",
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
    merchantWallet: "3Ab4Cd5Ef6Gh7Ij8Kl9Mn1Op2Qr3St4Uv5Wx6Yz7Aa8",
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
    merchantWallet: "9Zz8Yy7Xx6Ww5Vv4Uu3Tt2Ss1Rr9Qq8Pp7Oo6Nn5Mm4",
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
    merchantWallet: "5Bb6Cc7Dd8Ee9Ff1Gg2Hh3Ii4Jj5Kk6Ll7Mm8Nn9Oo1",
    category: "guide",
    title: "Private walking tour of Tbilisi — 3 hours",
    description:
      "Local historian walks you through Old Town, Abanotubani, and the hidden courtyards, ending with a wine bar stop. English & Russian.",
    priceUsdc: 40,
    city: "Tbilisi",
    image:
      "https://images.unsplash.com/photo-1596395819057-e37f0fc9c303?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "svaneti-trek",
    merchantName: "Mestia Trek Co.",
    merchantWallet: "2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj1Kk2Ll3Mm4Nn5Oo6Pp7",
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
