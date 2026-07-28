import { useTranslations } from "next-intl";

export function PromoCodesEmptyState() {
  const t = useTranslations("admin.promoCodes");
  return (
    <div className="py-12 text-center text-sm text-muted-foreground">
      {t("empty")}
    </div>
  );
}
