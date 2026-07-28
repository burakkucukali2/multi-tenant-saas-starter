"use client";

import { useCallback, useState } from "react";

import { useRouter } from "@/i18n/navigation";
import { mapSigninError } from "@lib/auth/map-auth-error";
import { useCooldown } from "@lib/hooks/use-cooldown";
import { toast } from "@lib/toast";
import { resolveAuthenticatedSignInRedirectAction } from "@modules/auth/auth.actions";
import { signInWithEmail, type LoginCredentials } from "@modules/auth/auth.client";
import { initiateLoginAction } from "@modules/otp/otp.actions";
import { apiVerifyPreAuthOtp } from "@modules/otp/otp.client";
import { useTranslations } from "next-intl";

import { OTP_ERROR_KEY_MAP } from "./otp-error-map";
import { OtpStatus } from "./types";

const OTP_TTL = 60;

export interface UseOtpLoginStepProps {
  credentials: LoginCredentials;
  onSuccess: (redirectTo: string) => void;
  onBack: () => void;
}

export interface UseOtpLoginStepReturn {
  code: string;
  setCode: (value: string) => void;
  status: OtpStatus;
  isPending: boolean;
  cooldown: number;
  handleVerify: () => Promise<void>;
  handleResend: () => Promise<void>;
}

export function useOtpLoginStep({
  credentials,
  onSuccess,
  onBack,
}: UseOtpLoginStepProps): UseOtpLoginStepReturn {
  // auth.mfa covers OTP UI strings; auth.login covers sign-in error strings —
  // intentionally separate namespaces since login errors are shared with the password step.
  const t = useTranslations("auth.mfa");
  const tLogin = useTranslations("auth.login");
  const router = useRouter();

  const [code, setCode] = useState("");
  const [status, setStatus] = useState<OtpStatus>("idle");
  const { cooldown, restart: restartCooldown } = useCooldown(OTP_TTL);

  const isPending = status !== "idle";

  // Destructure to primitives so useCallback deps are stable across parent re-renders.
  const { email, password } = credentials;

  const handleVerify = useCallback(async () => {
    if (code.length !== 6 || isPending) return;
    setStatus("verifying");
    try {
      await apiVerifyPreAuthOtp(email, code);

      const signInResult = await signInWithEmail(email, password);
      if (signInResult.status === "error") {
        const errorKey = mapSigninError(signInResult.code, signInResult.message);
        toast.error(tLogin(`errors.${errorKey}`));
        onBack();
        return;
      }

      router.refresh();

      const result = await resolveAuthenticatedSignInRedirectAction(email);
      if (result.status === "error") {
        const errorKey = mapSigninError(result.code, result.message);
        toast.error(tLogin(`errors.${errorKey}`));
        onBack();
        return;
      }

      onSuccess(result.redirect);
    } catch (err) {
      const reason = err instanceof Error ? err.message : "unexpected";
      toast.error(t(`errors.${OTP_ERROR_KEY_MAP[reason] ?? "unexpected"}`));
      setCode("");
    } finally {
      setStatus("idle");
    }
  }, [code, isPending, email, password, onBack, onSuccess, router, t, tLogin]);

  const handleResend = useCallback(async () => {
    // Guard is redundant when called from the disabled button, but kept as a
    // programmatic safeguard for any non-UI callers.
    if (cooldown > 0 || isPending) return;
    setStatus("resending");
    try {
      const result = await initiateLoginAction(email);
      if ("error" in result) {
        toast.error(
          result.error === "too_many_requests" ? t("errors.rateLimited") : t("errors.sendFailed")
        );
        return;
      }
      restartCooldown();
      setCode("");
      toast.success(t("codeSent"));
    } catch {
      toast.error(t("errors.sendFailed"));
    } finally {
      setStatus("idle");
    }
  }, [cooldown, isPending, email, restartCooldown, t]);

  return { code, setCode, status, isPending, cooldown, handleVerify, handleResend };
}
