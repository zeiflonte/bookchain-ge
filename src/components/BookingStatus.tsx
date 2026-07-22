import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { solscanTx } from "@/lib/config";
import { shortAddress } from "@/lib/utils";
import type { BookingStatus as Status } from "@/lib/types";

const STATUS_META: Record<
  Status,
  { label: string; variant: "secondary" | "warning" | "success" | "destructive" }
> = {
  PENDING: { label: "Pending", variant: "secondary" },
  PAID_ESCROW: { label: "Paid · in escrow", variant: "warning" },
  RELEASED: { label: "Released to merchant", variant: "success" },
  CANCELLED: { label: "Cancelled", variant: "destructive" },
};

export function StatusBadge({ status }: { status: Status }) {
  const meta = STATUS_META[status];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

export function TxLink({ label, sig }: { label: string; sig?: string }) {
  if (!sig) return null;
  return (
    <a
      href={solscanTx(sig)}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
    >
      {label}: {shortAddress(sig, 6)}
      <ExternalLink className="h-3.5 w-3.5" />
    </a>
  );
}

export function BookingStatusBlock({
  status,
  escrowTxSig,
  releaseTxSig,
}: {
  status: Status;
  escrowTxSig?: string;
  releaseTxSig?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Status</span>
        <StatusBadge status={status} />
      </div>
      <div className="flex flex-col gap-1">
        <TxLink label="Escrow tx" sig={escrowTxSig} />
        <TxLink label="Release tx" sig={releaseTxSig} />
      </div>
    </div>
  );
}
