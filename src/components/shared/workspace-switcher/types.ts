import type { Workspace } from "@components/layout/types";

export interface WorkspaceSwitcherProps {
  readonly workspaces: ReadonlyArray<Workspace>;
  readonly currentWorkspace: Workspace;
  readonly open: boolean;
}
