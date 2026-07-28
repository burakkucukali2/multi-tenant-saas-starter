"use client";

import { Button } from "@components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@components/ui/input-otp";
import { type LoginCredentials } from "@modules/auth/auth.client";
import { useTranslations } from "next-intl";

import { OtpResendButton } from "./otp-resend-button";
import { OtpVerifyButton } from "./otp-verify-button";
import { useOtpLoginStep } from "./useOtpLoginStep";

export interface OtpLoginStepProps {
  credentials: LoginCredentials;
  onSuccess: (redirectTo: string) => void;
  onBack: () => void;
}

export function OtpLoginStep({ credentials, onSuccess, onBack }: OtpLoginStepProps) {
  const t = useTranslations("auth.mfa");
  const { code, setCode, status, isPending, cooldown, handleVerify, handleResend } =
    useOtpLoginStep({ credentials, onSuccess, onBack });

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <p className="text-sm font-medium">{t("verifyTitle")}</p>
        <p className="text-sm text-muted-foreground">{t("verifySubtitle")}</p>
      </div>

      <div className="flex flex-col items-center gap-4">
        <InputOTP
          maxLength={6}
          value={code}
          onChange={setCode}
          disabled={isPending}
          autoFocus
          aria-label={t("code")}
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </div>

      <OtpVerifyButton
        onVerify={handleVerify}
        disabled={isPending || code.length !== 6}
        isVerifying={status === "verifying"}
      />

      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          {t("backToSignIn")}
        </Button>

        <OtpResendButton
          onResend={handleResend}
          disabled={cooldown > 0 || isPending}
          isResending={status === "resending"}
          cooldown={cooldown}
        />
      </div>
    </div>
  );
}
