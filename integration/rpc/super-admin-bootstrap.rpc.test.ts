import { createServiceRoleClient } from "../setup/db-client";
import { hasIntegrationEnv } from "../setup/env";

const describeIntegration = hasIntegrationEnv() ? describe : describe.skip;

async function hasBootstrapRpc(): Promise<boolean> {
  const admin = createServiceRoleClient();
  const { error } = await admin.rpc("bootstrap_super_admin", {
    p_user_id: "00000000-0000-0000-0000-000000000001",
    p_email: "probe@integration.local",
  });

  if (!error) return true;
  const message = error.message ?? "";
  return !message.includes("Could not find the function");
}

describeIntegration("super admin bootstrap RPC", () => {
  const superAdminEmail = "validation-super-admin@e2e.local";
  let rpcAvailable = false;

  beforeAll(async () => {
    rpcAvailable = await hasBootstrapRpc();
  });

  it("bootstrap_super_admin is idempotent for seeded super admin", async () => {
    if (!rpcAvailable) return;

    const admin = createServiceRoleClient();

    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("id")
      .eq("email", superAdminEmail)
      .maybeSingle();

    expect(profileError).toBeNull();
    if (!profile?.id) return;

    const first = await admin.rpc("bootstrap_super_admin", {
      p_user_id: profile.id,
      p_email: superAdminEmail,
    });
    expect(first.error).toBeNull();

    const second = await admin.rpc("bootstrap_super_admin", {
      p_user_id: profile.id,
      p_email: superAdminEmail,
    });
    expect(second.error).toBeNull();

    const { data: rows, error: countError } = await admin
      .from("platform_admins")
      .select("id")
      .eq("role", "super_admin");

    expect(countError).toBeNull();
    expect(rows?.length).toBe(1);
  });

  it("rejects bootstrap when user has memberships", async () => {
    if (!rpcAvailable) return;

    const admin = createServiceRoleClient();

    const { data: memberProfile } = await admin
      .from("profiles")
      .select("id, email")
      .eq("email", "validation-owner-a@e2e.local")
      .maybeSingle();

    if (!memberProfile?.id) return;

    const { error } = await admin.rpc("bootstrap_super_admin", {
      p_user_id: memberProfile.id,
      p_email: memberProfile.email,
    });

    expect(error).not.toBeNull();
    expect(error?.message).toContain("SUPER_ADMIN_CANNOT_HAVE_MEMBERSHIPS");
  });

  it("does not fail with audit actor required during bootstrap", async () => {
    if (!rpcAvailable) return;

    const admin = createServiceRoleClient();
    const { data: existingSuperAdmin } = await admin
      .from("platform_admins")
      .select("user_id")
      .eq("role", "super_admin")
      .maybeSingle();

    if (existingSuperAdmin?.user_id) return;

    const probeEmail = `bootstrap-audit-probe-${Date.now()}@integration.local`;
    const probePassword = "IntegrationProbe123!";

    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: probeEmail,
      password: probePassword,
      email_confirm: true,
    });

    expect(createError).toBeNull();
    if (!created.user?.id) return;

    const userId = created.user.id;

    try {
      const { error: profileError } = await admin.from("profiles").upsert({
        id: userId,
        email: probeEmail,
      });
      expect(profileError).toBeNull();

      const { error } = await admin.rpc("bootstrap_super_admin", {
        p_user_id: userId,
        p_email: probeEmail,
      });

      expect(error).toBeNull();

      const { data: auditRows, error: auditError } = await admin
        .from("admin_audit_logs")
        .select("admin_id, action")
        .eq("admin_id", userId)
        .eq("action", "platform_admin.bootstrapped");

      expect(auditError).toBeNull();
      expect(auditRows?.length).toBe(1);
    } finally {
      await admin.from("platform_admins").delete().eq("user_id", userId);
      await admin.from("admin_audit_logs").delete().eq("admin_id", userId);
      await admin.from("profiles").delete().eq("id", userId);
      await admin.auth.admin.deleteUser(userId);
    }
  });
});
