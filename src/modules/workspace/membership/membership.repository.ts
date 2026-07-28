import type { IDatabaseClient } from "@services/interfaces/database";

export async function getMembershipByUserAndWorkspace(
  supabase: IDatabaseClient,
  userId: string,
  workspaceId: string
) {
  const { data, error } = await supabase
    .from("memberships")
    .select("role")
    .eq("user_id", userId)
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (error) throw error;

  return data;
}
