import type { IDatabaseClient } from "@services/interfaces/database";

import type { OtpCode } from "./types";

export async function getOtpByUserId(
  supabase: IDatabaseClient,
  userId: string
): Promise<OtpCode | null> {
  const { data, error } = await supabase
    .from("otp_codes")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data as OtpCode | null;
}

export async function deleteOtpByUserId(
  supabase: IDatabaseClient,
  userId: string
): Promise<void> {
  const { error } = await supabase.from("otp_codes").delete().eq("user_id", userId);
  if (error) throw error;
}

export async function insertOtpCode(
  supabase: IDatabaseClient,
  data: { user_id: string; code_hash: string; expires_at: string }
): Promise<void> {
  const { error } = await supabase.from("otp_codes").insert(data);
  if (error) throw error;
}

export async function deleteOtpById(
  supabase: IDatabaseClient,
  otpId: string
): Promise<void> {
  const { error } = await supabase.from("otp_codes").delete().eq("id", otpId);
  if (error) throw error;
}

export async function enableTwoFactor(
  supabase: IDatabaseClient,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from("profiles")
    .update({ two_factor_enabled: true })
    .eq("id", userId);
  if (error) throw error;
}

export async function disableTwoFactor(
  supabase: IDatabaseClient,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from("profiles")
    .update({ two_factor_enabled: false })
    .eq("id", userId);
  if (error) throw error;
}

export async function getTwoFactorEnabled(
  supabase: IDatabaseClient,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from("profiles")
    .select("two_factor_enabled")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return (data as { two_factor_enabled: boolean } | null)?.two_factor_enabled ?? false;
}

export async function getTwoFactorEnabledByEmail(
  supabase: IDatabaseClient,
  email: string
): Promise<{ userId: string; enabled: boolean } | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, two_factor_enabled")
    .eq("email", email)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const row = data as { id: string; two_factor_enabled: boolean };
  return { userId: row.id, enabled: row.two_factor_enabled };
}
