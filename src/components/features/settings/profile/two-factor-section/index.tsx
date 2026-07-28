"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@components/ui/card";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@components/ui/input-otp";
import { toast } from "@lib/toast";
import { LoaderCircleIcon, RefreshCwIcon, ShieldCheckIcon, ShieldOffIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import type { TwoFactorSectionProps, TwoFactorState } from "./types";

const OTP_TTL = 60;

async function sendOtp(purpose: "enable_2fa" | "disable_2fa") {
  const res = await fetch("/api/2fa/send-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ purpose }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? "send_failed");
  }
}

async function verifyOtp(code: string, purpose: "enable_2fa" | "disable_2fa") {
  const res = await fetch("/api/2fa/verify-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, purpose }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? "unexpected");
  }
}

export function TwoFactorSection({ initialEnabled }: TwoFactorSectionProps) {
  const t = useTranslations("auth.mfa");
  const tProfile = useTranslations("settings.profile");
  const tCommon = useTranslations("common");

  const [state, setState] = useState<TwoFactorState>(initialEnabled ? "enabled" : "disabled");
  const [code, setCode] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCooldown = useCallback(() => {
    setCooldown(OTP_TTL);
    if (cooldownRef.current) clearInterval(cooldownRef.current);
    cooldownRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(cooldownRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(
    () => () => {
      if (cooldownRef.current) clearInterval(cooldownRef.current);
    },
    []
  );

  const handleSendOtp = async (purpose: "enable_2fa" | "disable_2fa") => {
    setIsPending(true);
    try {
      await sendOtp(purpose);
      startCooldown();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      toast.error(
        msg.includes("Too many") || msg === "too_many_requests"
          ? t("errors.rateLimited")
          : t("errors.sendFailed")
      );
    } finally {
      setIsPending(false);
    }
  };

  const handleEnableStart = async () => {
    setState("enabling_send");
    await handleSendOtp("enable_2fa");
    setState("enabling_verify");
  };

  const handleDisableStart = async () => {
    setState("disabling_send");
    await handleSendOtp("disable_2fa");
    setState("disabling_verify");
  };

  const handleVerify = async (value: string, purpose: "enable_2fa" | "disable_2fa") => {
    if (value.length !== 6 || isPending) return;
    setIsPending(true);
    try {
      await verifyOtp(value, purpose);
      if (purpose === "enable_2fa") {
        toast.success(t("enroll.success"));
        setState("enabled");
      } else {
        toast.success(t("disable.success"));
        setState("disabled");
      }
      setCode("");
    } catch (err) {
      const reason = err instanceof Error ? err.message : "unexpected";
      const keyMap: Record<string, string> = {
        invalid: "invalidCode",
        expired: "expiredCode",
        too_many_attempts: "tooManyAttempts",
      };
      toast.error(
        t(`${purpose === "enable_2fa" ? "enroll" : "disable"}.errors.${keyMap[reason] ?? "unexpected"}`)
      );
      setCode("");
    } finally {
      setIsPending(false);
    }
  };

  const handleResend = async (purpose: "enable_2fa" | "disable_2fa") => {
    if (cooldown > 0 || isPending) return;
    setIsPending(true);
    try {
      await sendOtp(purpose);
      startCooldown();
      setCode("");
      toast.success(t("codeSent"));
    } catch {
      toast.error(t("errors.sendFailed"));
    } finally {
      setIsPending(false);
    }
  };

  const handleCancel = () => {
    setState(state.startsWith("enabl") ? "disabled" : "enabled");
    setCode("");
    if (cooldownRef.current) clearInterval(cooldownRef.current);
    setCooldown(0);
  };

  const isEnabled = state === "enabled";

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
            {isEnabled ? (
              <ShieldCheckIcon className="size-4 text-primary" />
            ) : (
              <ShieldOffIcon className="size-4 text-muted-foreground" />
            )}
          </div>
          <div>
            <CardTitle>{tProfile("twoFactor")}</CardTitle>
            <CardDescription className="mt-1">{tProfile("twoFactorDescription")}</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {state === "disabled" && (
          <>
            <p className="text-sm text-muted-foreground">{t("status.disabled")}</p>
            <Button onClick={handleEnableStart} disabled={isPending}>
              {isPending && <LoaderCircleIcon className="size-4 animate-spin" />}
              {t("status.enableButton")}
            </Button>
          </>
        )}

        {state === "enabling_send" && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <LoaderCircleIcon className="size-4 animate-spin" />
            {t("sendingCode")}
          </div>
        )}

        {state === "enabling_verify" && (
          <OtpVerifyPanel
            description={t("enroll.checkEmailDescription")}
            code={code}
            isPending={isPending}
            cooldown={cooldown}
            onCodeChange={setCode}
            onComplete={(v) => handleVerify(v, "enable_2fa")}
            onConfirm={() => handleVerify(code, "enable_2fa")}
            onResend={() => handleResend("enable_2fa")}
            onCancel={handleCancel}
            confirmLabel={t("enroll.confirm")}
            confirmingLabel={t("enroll.confirming")}
            cancelLabel={tCommon("cancel")}
            resendLabel={t("resendCode")}
            resendInLabel={t("resendIn", { seconds: cooldown })}
          />
        )}

        {state === "enabled" && (
          <>
            <p className="text-sm text-muted-foreground">{t("status.enabled")}</p>
            <Button
              variant="outline"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={handleDisableStart}
              disabled={isPending}
            >
              {isPending && <LoaderCircleIcon className="size-4 animate-spin" />}
              {t("status.disableButton")}
            </Button>
          </>
        )}

        {state === "disabling_send" && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <LoaderCircleIcon className="size-4 animate-spin" />
            {t("sendingCode")}
          </div>
        )}

        {state === "disabling_verify" && (
          <OtpVerifyPanel
            description={t("disable.checkEmailDescription")}
            code={code}
            isPending={isPending}
            cooldown={cooldown}
            onCodeChange={setCode}
            onComplete={(v) => handleVerify(v, "disable_2fa")}
            onConfirm={() => handleVerify(code, "disable_2fa")}
            onResend={() => handleResend("disable_2fa")}
            onCancel={handleCancel}
            confirmLabel={t("disable.confirm")}
            confirmingLabel={t("disable.confirming")}
            cancelLabel={tCommon("cancel")}
            resendLabel={t("resendCode")}
            resendInLabel={t("resendIn", { seconds: cooldown })}
          />
        )}
      </CardContent>
    </Card>
  );
}

interface OtpVerifyPanelProps {
  description: string;
  code: string;
  isPending: boolean;
  cooldown: number;
  onCodeChange: (v: string) => void;
  onComplete: (v: string) => void;
  onConfirm: () => void;
  onResend: () => void;
  onCancel: () => void;
  confirmLabel: string;
  confirmingLabel: string;
  cancelLabel: string;
  resendLabel: string;
  resendInLabel: string;
}

function OtpVerifyPanel({
  description,
  code,
  isPending,
  cooldown,
  onCodeChange,
  onComplete,
  onConfirm,
  onResend,
  onCancel,
  confirmLabel,
  confirmingLabel,
  cancelLabel,
  resendLabel,
  resendInLabel,
}: OtpVerifyPanelProps) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{description}</p>

      <InputOTP
        maxLength={6}
        value={code}
        onChange={onCodeChange}
        onComplete={onComplete}
        disabled={isPending}
        autoFocus
        aria-label="One-time password"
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

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={onConfirm} disabled={isPending || code.length !== 6}>
          {isPending && <LoaderCircleIcon className="size-4 animate-spin" />}
          {isPending ? confirmingLabel : confirmLabel}
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={isPending}>
          {cancelLabel}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto text-xs text-muted-foreground"
          onClick={onResend}
          disabled={cooldown > 0 || isPending}
        >
          <RefreshCwIcon className="size-3" />
          {cooldown > 0 ? resendInLabel : resendLabel}
        </Button>
      </div>
    </div>
  );
}
