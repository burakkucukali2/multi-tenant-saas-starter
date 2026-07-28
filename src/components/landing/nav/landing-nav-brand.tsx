import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function LandingNavBrand() {
  const t = await getTranslations("nav");

  return (
    <Link href="/" className="flex items-center gap-2">
      <div className="flex size-7 items-center justify-center rounded-lg bg-primary">
        <svg
          className="size-4 text-primary-foreground"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      </div>
      <span className="text-sm font-semibold tracking-tight text-foreground">{t("brand")}</span>
    </Link>
  );
}
