import { useTranslations } from "next-intl";

export function OverviewHeader() {
  const t = useTranslations("admin.overview");

  return (
    <div className="mb-6">
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("description")}</p>
    </div>
  );
}
