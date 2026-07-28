import type { IDatabaseClient } from "@services/interfaces/database";

import type { PasswordHistoryEntry, PasswordResetToken } from "./types";

export async function getProfileIdByEmail(
  supabase: IDatabaseClient,
  email: string
): Promise<string | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", email)
    .is("deleted_at", null)
    .maybeSingle();

  if (error) throw error;
  const id = data?.id;
  return typeof id === "string" ? id : null;
}

export async function deleteActivePasswordResetTokensByUserId(
  supabase: IDatabaseClient,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from("password_reset_tokens")
    .delete()
    .eq("user_id", userId)
    .is("used_at", null);

  if (error) throw error;
}

export async function insertPasswordResetToken(
  supabase: IDatabaseClient,
  data: {
    user_id: string;
    token_hash: string;
    expires_at: string;
    request_ip: string | null;
  }
): Promise<void> {
  const { error } = await supabase.from("password_reset_tokens").insert(data);
  if (error) throw error;
}

export async function getPasswordResetTokenByHash(
  supabase: IDatabaseClient,
  tokenHash: string
): Promise<PasswordResetToken | null> {
  const { data, error } = await supabase
    .from("password_reset_tokens")
    .select("*")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (error) throw error;
  return data as PasswordResetToken | null;
}

export async function markPasswordResetTokenUsed(
  supabase: IDatabaseClient,
  tokenId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from("password_reset_tokens")
    .update({ used_at: new Date().toISOString() })
    .eq("id", tokenId)
    .is("used_at", null)
    .select("id")
    .maybeSingle();

  if (error) throw error;
  return !!data;
}

export async function getRecentPasswordHistory(
  supabase: IDatabaseClient,
  userId: string,
  limit: number
): Promise<PasswordHistoryEntry[]> {
  const { data, error } = await supabase
    .from("password_history")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []) as PasswordHistoryEntry[];
}

export async function insertPasswordHistory(
  supabase: IDatabaseClient,
  data: { user_id: string; password_hash: string }
): Promise<void> {
  const { error } = await supabase.from("password_history").insert(data);
  if (error) throw error;
}

export async function deletePasswordHistoryBeyondLimit(
  supabase: IDatabaseClient,
  userId: string,
  keep: number
): Promise<void> {
  const { data, error } = await supabase
    .from("password_history")
    .select("id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  
  // @ts-expect-error Supabase select row typing omits id on ordered slice results
  const idsToDelete = (data ?? []).slice(keep).map((row) => row.id);
  if (idsToDelete.length === 0) return;

  const { error: deleteError } = await supabase
    .from("password_history")
    .delete()
    .in("id", idsToDelete);

  if (deleteError) throw deleteError;
}
