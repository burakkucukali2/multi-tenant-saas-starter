"use client";

import { Button } from "@components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface OtpVerifyButtonProps {
  onVerify: () => void;
  disabled: boolean;
  isVerifying: boolean;
}

export function OtpVerifyButton({ onVerify, disabled, isVerifying }: OtpVerifyButtonProps) {
  const t = useTranslations("auth.mfa");

  return (
    <Button className="w-full" onClick={onVerify} disabled={disabled}>
      {isVerifying ? (
        <>
          <LoaderCircleIcon className="size-4 animate-spin" />
          {t("verifying")}
        </>
      ) : (
        t("verify")
      )}
    </Button>
  );
}
