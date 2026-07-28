"use client";

import { useState } from "react";

import { Link } from "@/i18n/navigation";
import { AuthForm } from "@components/features/auth/auth-form";
import { LoginButton } from "@components/features/auth/login-button";
import { AuthCard } from "@components/layout/auth/auth-card";
import { Tabs, TabsList, TabsTrigger } from "@components/ui/tabs";
import { LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

type AuthMode = "login" | "signup";

type LoginCardProps = {
  onDismissConfirmationNotice?: () => void;
};

export function LoginCard({ onDismissConfirmationNotice }: LoginCardProps) {
  const t = useTranslations("auth");
  const [mode, setMode] = useState<AuthMode>("login");
  const [isNavigating, setIsNavigating] = useState(false);

  if (isNavigating) {
    return (
      <AuthCard>
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <LoaderCircleIcon className="size-8 animate-spin text-muted-foreground" />
          <p className="text-sm font-medium">{t("login.redirecting")}</p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <Tabs value={mode} onValueChange={v => setMode(v as AuthMode)} className="mb-6 w-full">
        <TabsList className="w-full">
          <TabsTrigger value="login" className="flex-1">
            {t("login.signIn")}
          </TabsTrigger>
          <TabsTrigger value="signup" className="flex-1">
            {t("signup.createAccount")}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <AuthForm
        mode={mode}
        onNavigating={() => setIsNavigating(true)}
        onDismissConfirmationNotice={onDismissConfirmationNotice}
      />

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">{t("login.orContinueWith")}</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <LoginButton onNavigating={() => setIsNavigating(true)} />

      <p className="mt-5 text-center text-xs text-muted-foreground">
        {t("login.agreeText")}{" "}
        <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">
          {t("login.termsOfService")}
        </Link>{" "}
        {t("login.and")}{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
          {t("login.privacyPolicy")}
        </Link>
        .
      </p>
    </AuthCard>
  );
}
