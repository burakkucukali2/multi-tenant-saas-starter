import { useTranslations } from "next-intl";

export function SectionHeader() {
  const t = useTranslations("pricing");

  return (
    <div className="mb-16 text-center">
      <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        {t("sectionTitle")}
      </h2>
      <p className="mx-auto mt-4 max-w-sm text-base text-muted-foreground">
        {t("sectionDescription")}
      </p>
    </div>
  );
}
