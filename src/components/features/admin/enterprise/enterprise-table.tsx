"use client";

import { Badge } from "@components/ui/badge";
import { Button } from "@components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@components/ui/table";
import { formatCurrency } from "@lib/formatters/billing";
import type { EnterpriseSubscriptionWithMeta } from "@modules/enterprise/types";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

interface EnterpriseTableProps {
  items: EnterpriseSubscriptionWithMeta[];
  onEdit?: (item: EnterpriseSubscriptionWithMeta) => void;
  onRemove?: (item: EnterpriseSubscriptionWithMeta) => void;
}

function formatPrice(cents: number | null, currency: string, locale: string): string {
  if (cents === null) return "—";
  return formatCurrency(cents, currency, locale);
}

export function EnterpriseTable({ items, onEdit, onRemove }: EnterpriseTableProps) {
  const t = useTranslations("admin.enterprise");
  const locale = useLocale();

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
        {t("emptyState")}
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("columns.workspace")}</TableHead>
          <TableHead>{t("columns.plan")}</TableHead>
          <TableHead>{t("columns.pricing")}</TableHead>
          <TableHead>{t("columns.status")}</TableHead>
          <TableHead>{t("columns.renewalDate")}</TableHead>
          <TableHead>{t("columns.assignedBy")}</TableHead>
          <TableHead className="w-20" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map(item => (
          <TableRow key={item.id}>
            <TableCell>
              <div className="font-medium">{item.workspace_name}</div>
              <div className="text-xs text-muted-foreground">{item.workspace_slug}</div>
            </TableCell>
            <TableCell>{item.plan_name}</TableCell>
            <TableCell>
              <div className="text-xs">
                {item.custom_price_monthly !== null && (
                  <span>{formatPrice(item.custom_price_monthly, item.currency, locale)}{t("columns.pricingSuffixMo")}</span>
                )}
                {item.custom_price_monthly !== null && item.custom_price_yearly !== null && (
                  <span className="mx-1">·</span>
                )}
                {item.custom_price_yearly !== null && (
                  <span>{formatPrice(item.custom_price_yearly, item.currency, locale)}{t("columns.pricingSuffixYr")}</span>
                )}
                {item.custom_price_monthly === null && item.custom_price_yearly === null && (
                  <span>—</span>
                )}
              </div>
            </TableCell>
            <TableCell>
              <Badge
                variant={
                  item.subscription_status === "active" || item.subscription_status === "trialing"
                    ? "default"
                    : "destructive"
                }
              >
                {t(`status.${item.subscription_status}` as Parameters<typeof t>[0])}
              </Badge>
            </TableCell>
            <TableCell className="text-sm">
              {new Date(item.current_period_end).toLocaleDateString()}
            </TableCell>
            <TableCell className="text-xs text-muted-foreground">
              {item.assigned_by_email ?? "—"}
            </TableCell>
            <TableCell>
              {(onEdit || onRemove) && (
                <div className="flex gap-1">
                  {onEdit && (
                    <Button variant="ghost" size="icon" onClick={() => onEdit(item)}>
                      <PencilIcon className="size-3.5" />
                    </Button>
                  )}
                  {onRemove && (
                    <Button variant="ghost" size="icon" onClick={() => onRemove(item)}>
                      <Trash2Icon className="size-3.5 text-destructive" />
                    </Button>
                  )}
                </div>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
