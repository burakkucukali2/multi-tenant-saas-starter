import { Badge } from "@components/ui/badge";
import type { AdminReferral } from "@modules/admin/types";
import { useTranslations } from "next-intl";

export function ReferralStatusBadge({ status }: { status: AdminReferral["status"] }) {
  const t = useTranslations("admin.referrals.statusOptions");

  if (status === "converted") {
    return (
      <Badge variant="default" className="bg-green-500 hover:bg-green-500">
        {t("converted")}
      </Badge>
    );
  }
  if (status === "rewarded") {
    return (
      <Badge variant="default" className="bg-blue-500 hover:bg-blue-500">
        {t("rewarded")}
      </Badge>
    );
  }
  return <Badge variant="secondary">{t("pending")}</Badge>;
}
