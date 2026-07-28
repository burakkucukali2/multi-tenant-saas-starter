import Link from "next/link";
import { HomeIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Button } from "@components/ui/button";
import { BrandLogo } from "@components/shared/brand-logo";
import { GoBackButton } from "@components/shared/go-back-button";

export default async function NotFound() {
  const t = await getTranslations("errors.notFound");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="flex w-full max-w-md flex-col items-center gap-8 text-center">
        <BrandLogo />

        <div className="space-y-2">
          <p className="text-8xl font-bold tracking-tighter text-primary">404</p>
          <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("description")}</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/">
              <HomeIcon className="size-4" />
              {t("goHome")}
            </Link>
          </Button>
          <GoBackButton label={t("goBack")} />
        </div>
      </div>
    </div>
  );
}
