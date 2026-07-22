import { ShieldCheck, Zap, Wallet } from "lucide-react";
import { services } from "@/data/merchants";
import { ServiceCard } from "@/components/ServiceCard";

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b bg-gradient-to-b from-primary/10 to-background">
        <div className="container py-16 md:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
              Book Georgia. <span className="text-primary">Pay in crypto.</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Guest houses, cars, apartments, guides and tours from local
              Georgian businesses — paid in USDC and held safely in escrow
              until your service is confirmed. No exchange hunting, no cards.
            </p>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Feature
                icon={<ShieldCheck className="h-5 w-5" />}
                title="Escrow-protected"
                text="Funds held until the service is confirmed."
              />
              <Feature
                icon={<Zap className="h-5 w-5" />}
                title="Seconds, not days"
                text="Solana settlement for ~$0.001 in fees."
              />
              <Feature
                icon={<Wallet className="h-5 w-5" />}
                title="Cash out in GEL"
                text="Merchant guide to legal off-ramp to lari."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Catalog */}
      <section className="container py-12">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Explore services
            </h2>
            <p className="text-sm text-muted-foreground">
              {services.length} listings across Georgia · Solana devnet demo
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Feature({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-4 text-left">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="mt-3 font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
