import {
  deleteOtpById,
  deleteOtpByUserId,
  disableTwoFactor,
  enableTwoFactor,
  getOtpByUserId,
  getTwoFactorEnabled,
  getTwoFactorEnabledByEmail,
  insertOtpCode,
} from "@modules/otp/otp.repository";
import type { IDatabaseClient } from "@services/interfaces/database";
import crypto from "crypto";

const OTP_TTL_SECONDS = 60;
const MAX_ATTEMPTS = 5;

export function generateOtp(): string {
  return String(crypto.randomInt(100000, 999999));
}

export function hashOtp(otp: string): string {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

export async function issueOtpService(
  supabase: IDatabaseClient,
  userId: string
): Promise<string> {
  const otp = generateOtp();
  const codeHash = hashOtp(otp);
  const expiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000).toISOString();

  await deleteOtpByUserId(supabase, userId);
  await insertOtpCode(supabase, { user_id: userId, code_hash: codeHash, expires_at: expiresAt });

  return otp;
}

export type VerifyOtpResult =
  | { success: true }
  | { success: false; reason: "not_found" | "expired" | "too_many_attempts" | "invalid" };

export async function verifyOtpService(
  supabase: IDatabaseClient,
  userId: string,
  code: string
): Promise<VerifyOtpResult> {
  const record = await getOtpByUserId(supabase, userId);

  if (!record) return { success: false, reason: "not_found" };

  if (new Date(record.expires_at) < new Date()) {
    await deleteOtpById(supabase, record.id);
    return { success: false, reason: "expired" };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    return { success: false, reason: "too_many_attempts" };
  }

  const inputHash = hashOtp(code.trim());

  if (inputHash !== record.code_hash) {
    const { error } = await supabase
      .from("otp_codes")
      .update({ attempts: record.attempts + 1 })
      .eq("id", record.id);
    if (error) throw error;
    return { success: false, reason: "invalid" };
  }

  await deleteOtpById(supabase, record.id);
  return { success: true };
}

export async function enableTwoFactorService(
  supabase: IDatabaseClient,
  userId: string
): Promise<void> {
  await enableTwoFactor(supabase, userId);
}

export async function disableTwoFactorService(
  supabase: IDatabaseClient,
  userId: string
): Promise<void> {
  await disableTwoFactor(supabase, userId);
}

export async function getTwoFactorStatusService(
  supabase: IDatabaseClient,
  userId: string
): Promise<boolean> {
  return getTwoFactorEnabled(supabase, userId);
}

export type PreAuthCheckResult =
  | { requires2fa: false }
  | { requires2fa: true; userId: string }
  | { requires2fa: false; noProfile: true };

export async function checkPreAuthTwoFactorService(
  supabase: IDatabaseClient,
  email: string
): Promise<PreAuthCheckResult> {
  const result = await getTwoFactorEnabledByEmail(supabase, email);
  if (!result) return { requires2fa: false, noProfile: true } as PreAuthCheckResult;
  if (!result.enabled) return { requires2fa: false };
  return { requires2fa: true, userId: result.userId };
}
