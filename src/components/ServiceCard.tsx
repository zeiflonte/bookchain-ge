import Link from "next/link";
import { MapPin } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABELS, type Service } from "@/lib/types";
import { formatUsdc } from "@/lib/utils";

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Card className="flex flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        {service.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={service.image}
            alt={service.title}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : null}
        <Badge className="absolute left-3 top-3" variant="secondary">
          {CATEGORY_LABELS[service.category]}
        </Badge>
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          {service.city}
        </div>
        <CardTitle className="line-clamp-2 text-base leading-snug">
          {service.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-3">
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {service.description}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          by {service.merchantName}
        </p>
      </CardContent>
      <CardFooter className="flex items-center justify-between">
        <div>
          <span className="text-xl font-bold">
            {formatUsdc(service.priceUsdc)}
          </span>
          <span className="ml-1 text-sm text-muted-foreground">USDC</span>
        </div>
        <Button asChild>
          <Link href={`/service/${service.id}`}>Book</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
