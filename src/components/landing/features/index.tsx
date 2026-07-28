import { useTranslations } from "next-intl";
import { FEATURE_ICONS } from "@components/landing/features/constant";

type FeatureKey = "auth" | "workspaces" | "billing" | "designSystem" | "database" | "deploy";

const FEATURE_KEYS: FeatureKey[] = [
  "auth",
  "workspaces",
  "billing",
  "designSystem",
  "database",
  "deploy",
];

export function FeaturesSection() {
  const t = useTranslations("features");

  return (
    <section id="features" className="py-24">
      <div className="mx-auto max-w-container px-6">
        <div className="mb-16 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {t("sectionTitle")}
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_KEYS.map((key) => (
            <div
              key={key}
              className="group rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
            >
              <div className="mb-4 flex size-10 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
                {FEATURE_ICONS[key]}
              </div>
              <h3 className="mb-2 text-sm font-semibold text-foreground">{t(`${key}.title`)}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{t(`${key}.description`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
