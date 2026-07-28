"use client";

import { TableCell } from "@components/ui/table";
import { formatCurrency } from "@lib/formatters/billing";
import { useLocale } from "next-intl";

interface WorkspacePlanCellProps {
  planName: string | null;
  priceAmount: number | null;
  currency: string | null;
  planInterval: "month" | "year" | null;
}

export function WorkspacePlanCell({
  planName,
  priceAmount,
  currency,
  planInterval,
}: WorkspacePlanCellProps) {
  const locale = useLocale();

  if (!planName) {
    return (
      <TableCell>
        <span className="text-sm text-muted-foreground">—</span>
      </TableCell>
    );
  }

  return (
    <TableCell>
      <p className="text-sm font-medium">{planName}</p>
      {priceAmount != null && planInterval && (
        <p className="text-xs text-muted-foreground">
          {formatCurrency(priceAmount, currency ?? "usd", locale)}/{planInterval}
        </p>
      )}
    </TableCell>
  );
}
