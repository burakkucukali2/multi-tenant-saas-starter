"use client";

import type { Workspace } from "@modules/workspace/types";

import { useSidebarNavPush } from "@components/shared/sidebar-nav";

import { WorkspaceCard } from "./workspace-card";

interface WorkspaceListProps {
  workspaces: Workspace[];
}

export function WorkspaceList({ workspaces }: WorkspaceListProps) {
  const { getLinkClickHandler, isNavigatingTo, isNavigationPending } = useSidebarNavPush();

  return (
    <div className="space-y-2">
      {workspaces.map(workspace => (
        <WorkspaceCard
          key={workspace.id}
          {...workspace}
          getLinkClickHandler={getLinkClickHandler}
          isNavigatingTo={isNavigatingTo}
          isNavigationPending={isNavigationPending}
        />
      ))}
    </div>
  );
}
