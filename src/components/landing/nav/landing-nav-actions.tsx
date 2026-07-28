"use client";

import { memo } from "react";

import { GlobalTopBar } from "@components/shared/global-top-bar";
import { Button } from "@components/ui/button";
import { useAuthCache } from "@/src/auth/use-auth-cache";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export const LandingNavActions = memo(function LandingNavActions() {
  const { user, hydrated } = useAuthCache();
  const t = useTranslations("nav");

  const showGetStarted = hydrated && !user;

  return (
    <div className="flex min-w-0 shrink items-center gap-1 sm:gap-2">
      <GlobalTopBar showSignInLink={!showGetStarted} className="gap-1 sm:gap-2" />
      {showGetStarted ? (
        <Button size="sm" className="shrink-0" asChild>
          <Link href="/login">{t("getStarted")}</Link>
        </Button>
      ) : null}
    </div>
  );
});
