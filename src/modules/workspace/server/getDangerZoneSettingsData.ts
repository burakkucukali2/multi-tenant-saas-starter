import type { WorkspaceCapabilities } from "@lib/rbac/capabilities";
import { createRequestContext } from "@lib/server/context";
import type { Workspace } from "@modules/workspace/types";

export async function getDangerZoneSettingsData(slug: string): Promise<{
  workspace: Workspace;
  capabilities: WorkspaceCapabilities;
}> {
  const ctx = await createRequestContext(slug);
  const { workspace, capabilities } = ctx.membership!;
  return { workspace, capabilities };
}
