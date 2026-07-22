import {
  Building2,
  ArrowLeftRight,
  Handshake,
  Scale,
  Zap,
  AlertTriangle,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function CashoutPage() {
  return (
    <div className="container max-w-3xl py-10">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
        How to cash out crypto into lari (GEL)
      </h1>

      <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p className="text-muted-foreground">
          <span className="font-medium text-foreground">Disclaimer:</span> this
          is not legal advice. Rules and providers change — verify with a
          licensed professional before moving real funds.
        </p>
      </div>

      {/* Guest */}
      <section className="mt-8">
        <h2 className="text-xl font-semibold">For the traveler / guest</h2>
        <p className="mt-2 text-muted-foreground">
          Get USDC via an exchange (Binance, Kraken) or an in-wallet on-ramp,
          then pay inside the app. Payment settles on Solana in seconds for
          roughly $0.001 in fees.
        </p>
      </section>

      <Separator className="my-8" />

      {/* Merchant off-ramp */}
      <section>
        <h2 className="text-xl font-semibold">Merchant — cashing out to GEL</h2>
        <div className="mt-4 grid grid-cols-1 gap-4">
          <OptionCard
            icon={<Building2 className="h-5 w-5" />}
            title="Licensed Georgian VASP"
            badge="Most compliant"
            description="Sell USDC and withdraw GEL to a bank account (BOG / TBC). Requires KYC. The VASP handles AML and reporting."
          />
          <OptionCard
            icon={<ArrowLeftRight className="h-5 w-5" />}
            title="International exchange + P2P"
            description="Withdraw USDC to Binance / OKX over the Solana network, then use P2P 'Sell USDC for GEL' with a verified counterparty and bank transfer."
          />
          <OptionCard
            icon={<Handshake className="h-5 w-5" />}
            title="OTC / local exchange office"
            description="Swap USDC for GEL cash in person at a licensed OTC desk or exchange office. Fast, but check rates and legitimacy."
          />
        </div>
      </section>

      <Separator className="my-8" />

      {/* Legal framing */}
      <section>
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Scale className="h-5 w-5 text-primary" /> Legal framing (brief)
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
          <li>
            Since 2023 Georgia regulates{" "}
            <span className="font-medium text-foreground">VASPs</span>{" "}
            (Virtual Asset Service Providers) under the supervision of the{" "}
            <span className="font-medium text-foreground">
              National Bank of Georgia (NBG)
            </span>
            .
          </li>
          <li>
            A{" "}
            <span className="font-medium text-foreground">
              non-custodial design
            </span>{" "}
            (the platform never holds funds) is legally preferable — you are a
            software layer, not a financial intermediary. The off-ramp is done
            by a licensed VASP with their own KYC/AML.
          </li>
          <li>
            For a business, the income is accounted for and taxed under the
            general rules.
          </li>
        </ul>
      </section>

      <Separator className="my-8" />

      {/* Comparison callout */}
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" /> Why crypto escrow
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-background p-4">
            <div className="text-sm text-muted-foreground">USDC on Solana</div>
            <div className="mt-1 text-2xl font-bold text-emerald-600">
              ~$0.001
            </div>
            <div className="text-sm text-muted-foreground">
              in fees · settles in seconds
            </div>
          </div>
          <div className="rounded-lg bg-background p-4">
            <div className="text-sm text-muted-foreground">
              Bank card / Western Union
            </div>
            <div className="mt-1 text-2xl font-bold text-destructive">3–8%</div>
            <div className="text-sm text-muted-foreground">
              in fees · takes days
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function OptionCard({
  icon,
  title,
  description,
  badge,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  badge?: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              {icon}
            </span>
            {title}
          </CardTitle>
          {badge && <Badge variant="success">{badge}</Badge>}
        </div>
      </CardHeader>
      <CardContent>
        <CardDescription>{description}</CardDescription>
      </CardContent>
    </Card>
  );
}
