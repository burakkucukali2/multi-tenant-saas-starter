import type { Profile, ProfileAccountStatusRow } from "@modules/auth/types/profile";
import type { IDatabaseClient } from "@services/interfaces/database";
import type { DatabaseResult } from "@services/interfaces/types";

function asDatabaseResult<T>(result: DatabaseResult<Record<string, unknown>>): DatabaseResult<T> {
  return result as DatabaseResult<T>;
}

export async function upsertProfile(
  supabase: IDatabaseClient,
  data: { id: string; email?: string; full_name?: string }
) {
  const { error } = await supabase.from("profiles").upsert(data);

  if (error) throw error;
}

export async function getProfileById(
  supabase: IDatabaseClient,
  userId: string
): Promise<Profile | null> {
  const { data, error } = asDatabaseResult<Profile>(
    await supabase.from("profiles").select("*").eq("id", userId).maybeSingle()
  );

  if (error) throw error;

  return data;
}

export async function getProfileAccountStatus(
  supabase: IDatabaseClient,
  userId: string
): Promise<ProfileAccountStatusRow | null> {
  const { data, error } = asDatabaseResult<ProfileAccountStatusRow>(
    await supabase.from("profiles").select("is_banned, deleted_at").eq("id", userId).maybeSingle()
  );

  if (error) throw error;

  return data;
}
