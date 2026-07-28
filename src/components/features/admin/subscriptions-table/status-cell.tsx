"use client";

import { memo } from "react";

import { Badge } from "@components/ui/badge";
import { TableCell } from "@components/ui/table";
import type { AdminSubscription } from "@modules/admin/types";
import { useTranslations } from "next-intl";

import { SubscriptionStatusBadge } from "../subscription-status-badge";

interface StatusCellProps {
  status: AdminSubscription["status"];
  cancelAtPeriodEnd: boolean;
}

export const StatusCell = memo(function StatusCell({ status, cancelAtPeriodEnd }: StatusCellProps) {
  const t = useTranslations("admin.billing.statusLabels");
  return (
    <TableCell>
      <div className="flex items-center gap-2">
        <SubscriptionStatusBadge status={status} />
        {cancelAtPeriodEnd && (
          <Badge variant="outline" className="text-xs text-muted-foreground">
            {t("canceling")}
          </Badge>
        )}
      </div>
    </TableCell>
  );
});
