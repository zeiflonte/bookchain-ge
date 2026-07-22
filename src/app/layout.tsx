import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppWalletProvider } from "@/components/WalletProvider";
import { Header } from "@/components/Header";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "BookChain GE — Crypto escrow bookings for Georgia",
  description:
    "Book Georgian guest houses, cars, apartments, guides and tours. Pay in USDC via Solana escrow. Devnet demo.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <AppWalletProvider>
          <div className="relative flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <footer className="border-t py-6">
              <div className="container text-center text-sm text-muted-foreground">
                BookChain GE — Solana devnet demo · Superteam Georgia · Not a
                financial service.
              </div>
            </footer>
          </div>
          <Toaster richColors position="top-center" />
        </AppWalletProvider>
      </body>
    </html>
  );
}
