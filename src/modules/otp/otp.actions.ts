"use server";

import {
  checkPreAuthTwoFactorService,
  getTwoFactorStatusService,
  issueOtpService,
} from "@modules/otp/otp.service";
import { createServiceRoleDatabaseClient } from "@services/index";
import type { IDatabaseClient } from "@services/interfaces/database";

import { sendOtpEmail } from "@lib/email/resend";
import { getActiveLocale } from "@lib/i18n/locale";
import { createRequestContext } from "@lib/server/context";
import { AppError } from "@lib/server/errors";

export type TwoFactorStatusResult = { enabled: boolean } | { error: string };

export async function getTwoFactorStatusAction(): Promise<TwoFactorStatusResult> {
  try {
    const { supabase, user } = await createRequestContext();
    const enabled = await getTwoFactorStatusService(supabase, user.id);
    return { enabled };
  } catch (err) {
    if (err instanceof AppError) return { error: err.message };
    return { error: "Failed to get 2FA status" };
  }
}

export type InitiateLoginResult =
  | { requires2fa: false }
  | { requires2fa: true }
  | { error: string };

// In-memory rate limit: max 3 preflight checks per email per minute
const preflightRateMap = new Map<string, { count: number; resetAt: number }>();

function checkPreflightRate(email: string): boolean {
  const now = Date.now();
  const entry = preflightRateMap.get(email);
  if (!entry || entry.resetAt < now) {
    preflightRateMap.set(email, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 3) return false;
  entry.count += 1;
  return true;
}

export async function initiateLoginAction(email: string): Promise<InitiateLoginResult> {
  try {
    const locale = await getActiveLocale();
    if (!checkPreflightRate(email.toLowerCase())) {
      return { error: "too_many_requests" };
    }

    const serviceSupabase = createServiceRoleDatabaseClient() as unknown as IDatabaseClient;
    const check = await checkPreAuthTwoFactorService(serviceSupabase, email.toLowerCase());

    if (!check.requires2fa) {
      return { requires2fa: false };
    }

    // 2FA is required — issue OTP now, before any session is created
    const otp = await issueOtpService(serviceSupabase, check.userId);
    await sendOtpEmail({ to: email, otp, locale });

    return { requires2fa: true };
  } catch {
    // Fail open on unexpected errors to avoid leaking whether the email exists
    return { requires2fa: false };
  }
}
