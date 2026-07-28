import { Badge } from "@components/ui/badge";
import { useTranslations } from "next-intl";

interface PromoCodeStatusBadgeProps {
  isActive: boolean;
}

export function PromoCodeStatusBadge({ isActive }: PromoCodeStatusBadgeProps) {
  const t = useTranslations("admin.promoCodes.status");

  if (isActive) {
    return (
      <Badge variant="default" className="bg-green-500 hover:bg-green-500">
        {t("active")}
      </Badge>
    );
  }
  return <Badge variant="secondary">{t("inactive")}</Badge>;
}
