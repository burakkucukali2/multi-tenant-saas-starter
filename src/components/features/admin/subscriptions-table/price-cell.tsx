"use client";

import { memo } from "react";

import { TableCell } from "@components/ui/table";
import { formatCurrency } from "@lib/formatters/billing";
import { useLocale } from "next-intl";

interface PriceCellProps {
  planName: string;
  priceAmount: number | null;
  currency: string;
  interval: "month" | "year";
}

export const PriceCell = memo(function PriceCell({
  planName,
  priceAmount,
  currency,
  interval,
}: PriceCellProps) {
  const locale = useLocale();

  return (
    <TableCell>
      <p className="text-sm font-medium">{planName}</p>
      {priceAmount != null ? (
        <p className="text-xs text-muted-foreground">
          {formatCurrency(priceAmount, currency, locale)}/{interval}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">Custom</p>
      )}
    </TableCell>
  );
});
