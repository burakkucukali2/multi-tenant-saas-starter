"use client";

import { Badge } from "@components/ui/badge";
import { cn } from "@lib/utils";
import type { InvoiceStatusKey } from "@modules/billing/types";
import { useTranslations } from "next-intl";

const STATUS_VARIANTS: Record<
  InvoiceStatusKey,
  "default" | "secondary" | "destructive" | "outline"
> = {
  paid: "secondary",
  open: "outline",
  draft: "outline",
  void: "outline",
  uncollectible: "destructive",
  failed: "destructive",
  refunded: "secondary",
};

interface InvoiceStatusBadgeProps {
  status: InvoiceStatusKey;
  className?: string;
}

export function InvoiceStatusBadge({ status, className }: InvoiceStatusBadgeProps) {
  const t = useTranslations("settings.billing.invoices.status");

  return (
    <Badge
      variant={STATUS_VARIANTS[status]}
      className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium", className)}
    >
      {t(status)}
    </Badge>
  );
}
