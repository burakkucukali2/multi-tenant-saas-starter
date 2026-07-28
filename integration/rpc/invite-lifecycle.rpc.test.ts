import { randomBytes } from "node:crypto";

import {
  VALIDATION_PERSONAS,
  VALIDATION_WORKSPACE_SLUGS,
} from "../../scripts/validation-personas.constants";
import { createAuthenticatedClient, createServiceRoleClient } from "../setup/db-client";
import { hasIntegrationEnv } from "../setup/env";

const describeIntegration = hasIntegrationEnv() ? describe : describe.skip;

describeIntegration("invite lifecycle RPC", () => {
  const token = randomBytes(32).toString("hex");
  let inviteId: string | null = null;
  let workspaceId: string | null = null;

  beforeAll(async () => {
    const admin = createServiceRoleClient();
    const { data: workspace } = await admin
      .from("workspaces")
      .select("id")
      .eq("slug", VALIDATION_WORKSPACE_SLUGS.wsA)
      .maybeSingle();

    if (!workspace?.id) {
      throw new Error("Validation workspace A not found. Run: npm run seed:validation-personas");
    }

    workspaceId = workspace.id;

    const { data: owner } = await admin
      .from("profiles")
      .select("id")
      .eq("email", VALIDATION_PERSONAS.ownerA.email)
      .maybeSingle();

    if (!owner?.id) throw new Error("Owner A profile not found");

    const { data: inviteTarget } = await admin
      .from("profiles")
      .select("id")
      .eq("email", VALIDATION_PERSONAS.inviteTarget.email)
      .maybeSingle();

    if (inviteTarget?.id) {
      await admin.from("memberships").delete().eq("user_id", inviteTarget.id);
      await admin
        .from("invites")
        .delete()
        .eq("email", VALIDATION_PERSONAS.inviteTarget.email)
        .eq("workspace_id", workspaceId);
    }

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 48);

    const { data, error } = await admin
      .from("invites")
      .insert({
        workspace_id: workspaceId,
        email: VALIDATION_PERSONAS.inviteTarget.email,
        role: "member",
        token,
        invited_by: owner.id,
        expires_at: expiresAt.toISOString(),
        status: "pending",
      })
      .select("id")
      .single();

    if (error) throw error;
    inviteId = data.id;
  });

  afterAll(async () => {
    if (!inviteId) return;
    const admin = createServiceRoleClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("id")
      .eq("email", VALIDATION_PERSONAS.inviteTarget.email)
      .maybeSingle();

    if (profile?.id) {
      await admin.from("memberships").delete().eq("user_id", profile.id);
    }

    await admin.from("invites").delete().eq("id", inviteId);
  });

  it("invite target — accepts invite via RPC", async () => {
    const client = await createAuthenticatedClient(VALIDATION_PERSONAS.inviteTarget.email);

    const { error } = await client.rpc("accept_invite", { p_token: token });
    expect(error).toBeNull();

    const { data: memberships, error: membershipError } = await client
      .from("memberships")
      .select("role")
      .eq("workspace_id", workspaceId!);

    expect(membershipError).toBeNull();
    expect(memberships?.some((row) => row.role === "member")).toBe(true);
  });
});
