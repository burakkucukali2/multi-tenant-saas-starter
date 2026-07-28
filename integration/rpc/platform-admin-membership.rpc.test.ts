import { createAuthenticatedClient, createServiceRoleClient } from "../setup/db-client";
import { hasIntegrationEnv } from "../setup/env";

const describeIntegration = hasIntegrationEnv() ? describe : describe.skip;

async function hasSuperAdminMigration(): Promise<boolean> {
  const admin = createServiceRoleClient();
  const { error } = await admin.rpc("bootstrap_super_admin", {
    p_user_id: "00000000-0000-0000-0000-000000000001",
    p_email: "probe@integration.local",
  });
  if (!error) return true;
  const message = error.message ?? "";
  return !message.includes("Could not find the function");
}

describeIntegration("platform admin membership guards", () => {
  let migrationApplied = false;

  beforeAll(async () => {
    migrationApplied = await hasSuperAdminMigration();
  });

  it("admin_add_workspace_member rejects platform admin targets", async () => {
    if (!migrationApplied) return;

    const admin = createServiceRoleClient();

    const { data: platformAdminProfile } = await admin
      .from("profiles")
      .select("id")
      .eq("email", "validation-admin-a@e2e.local")
      .maybeSingle();

    const { data: workspace } = await admin
      .from("workspaces")
      .select("id")
      .eq("slug", "validation-ws-a")
      .maybeSingle();

    if (!platformAdminProfile?.id || !workspace?.id) return;

    let caller;
    try {
      caller = await createAuthenticatedClient("validation-super-admin@e2e.local");
    } catch {
      try {
        caller = await createAuthenticatedClient("validation-admin-a@e2e.local");
      } catch {
        return;
      }
    }

    const { error } = await caller.rpc("admin_add_workspace_member", {
      p_workspace_id: workspace.id,
      p_user_id: platformAdminProfile.id,
      p_role: "member",
      p_reason: null,
    });

    expect(error).not.toBeNull();
    expect(error?.message).toContain("PLATFORM_ADMIN_CANNOT_JOIN_WORKSPACE");
  });
});
