import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { getServiceById } from "@/data/merchants";
import { CATEGORY_LABELS } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PayPanel } from "@/components/PayPanel";
import { shortAddress } from "@/lib/utils";
import { solscanAddress } from "@/lib/config";

export default async function ServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const service = getServiceById(id);
  if (!service) notFound();

  return (
    <div className="container py-8">
      <Button variant="ghost" size="sm" asChild className="mb-4">
        <Link href="/">
          <ArrowLeft className="h-4 w-4" /> Back to listings
        </Link>
      </Button>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-xl border bg-muted">
            {service.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={service.image}
                alt={service.title}
                className="aspect-[16/9] w-full object-cover"
              />
            ) : null}
          </div>

          <div className="mt-6">
            <div className="flex items-center gap-3">
              <Badge variant="secondary">
                {CATEGORY_LABELS[service.category]}
              </Badge>
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {service.city}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight">
              {service.title}
            </h1>
            <p className="mt-4 text-muted-foreground">{service.description}</p>

            <div className="mt-6 rounded-lg border p-4 text-sm">
              <div className="font-medium">{service.merchantName}</div>
              <a
                href={solscanAddress(service.merchantWallet)}
                target="_blank"
                rel="noreferrer"
                className="text-muted-foreground hover:text-primary hover:underline"
              >
                Merchant wallet: {shortAddress(service.merchantWallet, 6)}
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-20">
            <PayPanel service={service} />
          </div>
        </div>
      </div>
    </div>
  );
}
