import { createRequestContext } from "@lib/server/context";

export async function getSettingsAccessContext(slug: string) {
  const ctx = await createRequestContext(slug);
  const { role, capabilities, workspace } = ctx.membership!;

  return { role, capabilities, workspace };
}

