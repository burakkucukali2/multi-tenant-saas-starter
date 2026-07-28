"use client";

import { Button } from "@components/ui/button";
import { LoaderCircleIcon, RefreshCwIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface OtpResendButtonProps {
  onResend: () => void;
  disabled: boolean;
  isResending: boolean;
  cooldown: number;
}

export function OtpResendButton({ onResend, disabled, isResending, cooldown }: OtpResendButtonProps) {
  const t = useTranslations("auth.mfa");

  return (
    <Button variant="ghost" size="sm" onClick={onResend} disabled={disabled}>
      {isResending ? (
        <LoaderCircleIcon className="size-3 animate-spin" />
      ) : (
        <RefreshCwIcon className="size-3" />
      )}
      <span aria-live="polite" aria-atomic="true">
        {cooldown > 0 ? t("resendIn", { seconds: cooldown }) : t("resendCode")}
      </span>
    </Button>
  );
}
