"use client";

import { Link } from "@/i18n/navigation";
import { Button } from "@components/ui/button";
import { AlertCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface ResetPasswordInvalidProps {
  reason: "invalid" | "expired" | "used" | "missing";
}

export function ResetPasswordInvalid({ reason }: ResetPasswordInvalidProps) {
  const t = useTranslations("auth.resetPassword");

  const description =
    reason === "expired"
      ? t("linkExpiredDescription")
      : reason === "used"
        ? t("linkUsedDescription")
        : t("linkErrorDescription");

  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
        <AlertCircleIcon className="size-6 text-destructive" />
      </div>
      <div>
        <p className="font-semibold">{t("linkErrorTitle")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <Button asChild className="w-full">
        <Link href="/forgot-password">{t("requestNewLink")}</Link>
      </Button>
      <Link
        href="/login"
        className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        {t("backToLogin")}
      </Link>
    </div>
  );
}
