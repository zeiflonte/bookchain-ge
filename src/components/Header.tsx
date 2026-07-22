"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Mountain } from "lucide-react";
import { cn } from "@/lib/utils";
import { CLUSTER, PAYMENT_MODE } from "@/lib/config";
import { Badge } from "@/components/ui/badge";

// WalletMultiButton touches window/localStorage → client-only, no SSR.
const WalletMultiButton = dynamic(
  async () =>
    (await import("@solana/wallet-adapter-react-ui")).WalletMultiButton,
  { ssr: false }
);

const navItems = [
  { href: "/", label: "Explore" },
  { href: "/merchant", label: "Merchant" },
  { href: "/cashout", label: "Cash out" },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Mountain className="h-5 w-5" />
            </span>
            <span className="text-lg tracking-tight">
              BookChain <span className="text-primary">GE</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                  pathname === item.href && "text-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="hidden sm:inline-flex">
            {CLUSTER} · {PAYMENT_MODE.toUpperCase()}
          </Badge>
          <WalletMultiButton />
        </div>
      </div>
    </header>
  );
}
