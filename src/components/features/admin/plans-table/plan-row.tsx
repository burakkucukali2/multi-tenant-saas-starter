"use client";

import { Badge } from "@components/ui/badge";
import { Button } from "@components/ui/button";
import { TableCell, TableRow } from "@components/ui/table";
import { formatCurrency } from "@lib/formatters/billing";
import type { AdminPlan } from "@modules/admin/types";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

interface PlanRowProps {
  plan: AdminPlan;
  onEdit?: (plan: AdminPlan) => void;
  onDelete?: (plan: AdminPlan) => void;
}

export function PlanRow({ plan, onEdit, onDelete }: PlanRowProps) {
  const t = useTranslations("admin.plans");
  const locale = useLocale();

  function formatPrice(amount: number | null, currency: string, interval: string): string {
    if (amount === null) return t("customPrice");
    return `${formatCurrency(amount, currency, locale)}/${interval}`;
  }

  const displayName = plan.name_i18n?.[locale] ?? plan.name;
  const displayDescription = plan.description_i18n?.[locale] ?? plan.description;

  return (
    <TableRow className={plan.is_active ? undefined : "opacity-50"}>
      <TableCell>
        <div className="font-medium">{displayName}</div>
        <div className="text-xs text-muted-foreground">{plan.slug}</div>
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">
        {displayDescription ?? <span className="italic">-</span>}
      </TableCell>
      <TableCell className="text-sm">{t(`billingModels.${plan.billing_model}`)}</TableCell>
      <TableCell className="text-sm font-medium">
        {formatPrice(plan.price_amount, plan.currency, plan.interval)}
      </TableCell>
      <TableCell>
        <Badge variant={plan.is_active ? "default" : "secondary"}>
          {plan.is_active ? t("active") : t("inactive")}
        </Badge>
      </TableCell>
      <TableCell>
        {(onEdit || onDelete) && (
          <div className="flex items-center justify-end gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(plan)}
                title={t("formDialog.titleEdit")}
              >
                <PencilIcon className="h-3.5 w-3.5" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(plan)}
                title={t("deletePlan.title")}
                className="text-destructive hover:text-destructive"
              >
                <Trash2Icon className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        )}
      </TableCell>
    </TableRow>
  );
}
