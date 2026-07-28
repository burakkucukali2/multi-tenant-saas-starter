import type { Workspace } from "@components/layout/types";

export function resolveCurrentWorkspace(
  workspaces: ReadonlyArray<Workspace>,
  slug: string,
): Workspace | null {
  return workspaces.find((w) => w.slug === slug) ?? null;
}