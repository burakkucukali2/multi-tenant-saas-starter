import { useTranslations } from "next-intl";

export function ReferralsEmptyState() {
  const t = useTranslations("admin.referrals");
  return (
    <div className="py-12 text-center text-sm text-muted-foreground">
      {t("empty")}
    </div>
  );
}
