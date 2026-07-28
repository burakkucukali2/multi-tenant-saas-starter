import type { WorkspaceSwitcherProps } from "@components/shared/workspace-switcher/types";
import { WorkspaceAvatar } from "@components/shared/workspace-switcher/workspace-avatar";
import { WorkspaceSelect } from "@components/shared/workspace-switcher/workspace-select";
import { WorkspaceSwitcherName } from "@components/shared/workspace-switcher/workspace-switcher-name";

export function WorkspaceSwitcher({ workspaces, currentWorkspace, open }: WorkspaceSwitcherProps) {
  const initial = currentWorkspace.name.charAt(0).toUpperCase();

  if (!open) {
    return (
      <div className="flex justify-center py-1">
        <WorkspaceAvatar initial={initial} name={currentWorkspace.name} collapsed />
      </div>
    );
  }

  if (workspaces.length <= 1) {
    return (
      <div className="flex min-w-0 flex-1 items-center gap-2 px-2 py-1">
        <WorkspaceAvatar initial={initial} name={currentWorkspace.name} />
        <WorkspaceSwitcherName
          name={currentWorkspace.name}
          className="text-sm font-medium text-sidebar-foreground"
        />
      </div>
    );
  }

  return <WorkspaceSelect workspaces={workspaces} currentWorkspace={currentWorkspace} />;
}
