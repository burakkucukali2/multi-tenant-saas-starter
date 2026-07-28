"use client";

import { useEffect } from "react";
import Link from "next/link";
import { HomeIcon, RotateCcwIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@components/ui/button";
import { BrandLogo } from "@components/shared/brand-logo";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const t = useTranslations("errors.unexpected");

  useEffect(() => {
    console.error("[ErrorBoundary]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="flex w-full max-w-md flex-col items-center gap-8 text-center">
        <BrandLogo />

        <div className="space-y-2">
          <p className="text-8xl font-bold tracking-tighter text-destructive">500</p>
          <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("description")}</p>
          {error.digest && (
            <p className="font-mono text-xs text-muted-foreground/60">
              {t("errorId")}: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={reset}>
            <RotateCcwIcon />
            {t("tryAgain")}
          </Button>
          <Button variant="outline" asChild>
            <Link href="/">
              <HomeIcon />
              {t("goHome")}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
