import { createAuthenticatedClient, createServiceRoleClient } from "../setup/db-client";
import { hasIntegrationEnv } from "../setup/env";

const describeIntegration = hasIntegrationEnv() ? describe : describe.skip;

describeIntegration("workspace create RPC", () => {
  const slug = `integration-ws-${Date.now()}`;
  let workspaceId: string | null = null;

  afterAll(async () => {
    if (!workspaceId) return;
    const admin = createServiceRoleClient();
    await admin.from("memberships").delete().eq("workspace_id", workspaceId);
    await admin.from("workspaces").delete().eq("id", workspaceId);
  });

  it("authenticated non-admin — creates workspace via RPC", async () => {
    const client = await createAuthenticatedClient("validation-invite-target@e2e.local");

    const { data, error } = await client.rpc("create_workspace", {
      workspace_name: "Integration Workspace",
      workspace_slug: slug,
    });

    expect(error).toBeNull();
    expect(data).toBeTruthy();
    workspaceId = data as string;

    const { data: workspace, error: readError } = await client
      .from("workspaces")
      .select("slug")
      .eq("id", workspaceId)
      .maybeSingle();

    expect(readError).toBeNull();
    expect(workspace?.slug).toBe(slug);
  });
});
