import { STATUS_VARIANTS } from "@components/features/admin/config";
import type { SubscriptionStatus } from "@components/features/admin/types";
import { Badge } from "@components/ui/badge";
import { useTranslations } from "next-intl";

interface SubscriptionStatusBadgeProps {
  status: SubscriptionStatus;
}

export function SubscriptionStatusBadge({ status }: SubscriptionStatusBadgeProps) {
  const t = useTranslations("admin.billing.statusLabels");

  if (!status) {
    return (
      <Badge variant="outline" className="text-muted-foreground">
        {t("noPlan")}
      </Badge>
    );
  }

  const variant = STATUS_VARIANTS[status];
  return <Badge variant={variant}>{t(status)}</Badge>;
}
