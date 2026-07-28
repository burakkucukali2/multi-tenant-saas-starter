"use client";

import { useTransition } from "react";

import { Button } from "@components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@components/ui/card";
import { sendPasswordResetAction } from "@modules/auth/password-reset.action";
import { KeyRoundIcon, LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { toast } from "@lib/toast";

export function ChangePasswordSection() {
  const t = useTranslations("settings.profile");
  const [isPending, startTransition] = useTransition();

  const handleSend = () => {
    startTransition(async () => {
      try {
        const result = await sendPasswordResetAction();
        if (result?.error) {
          toast.error(t("passwordResetFailed"));
        } else {
          toast.success(t("passwordResetSent"));
        }
      } catch {
        toast.error(t("passwordResetFailed"));
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRoundIcon className="size-4" />
          {t("changePassword")}
        </CardTitle>
        <CardDescription>{t("changePasswordDescription")}</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button variant="outline" onClick={handleSend} disabled={isPending}>
          {isPending ? (
            <>
              <LoaderCircleIcon className="size-4 animate-spin" />
              {t("sendingResetEmail")}
            </>
          ) : (
            t("sendResetEmail")
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
