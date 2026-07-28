import { createRequestContext } from "@lib/server/context";
import type { Workspace } from "@modules/workspace/types";

export async function getGeneralSettingsData(slug: string): Promise<{ workspace: Workspace }> {
  const ctx = await createRequestContext(slug);
  const { workspace } = ctx.membership!;
  return { workspace };
}
