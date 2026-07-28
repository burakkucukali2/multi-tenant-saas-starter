"use client";

import type { Workspace } from "@components/layout/types";
import { resolveCurrentWorkspace } from "@components/layout/utils";
import { BrandIcon } from "@components/shared/brand-logo";
import { CollapsedBrand } from "@components/shared/common-sidebar";
import { WorkspaceSwitcher } from "@components/shared/workspace-switcher";

import { SidebarToggle } from "./sidebar-toggle";

interface SidebarBrandProps {
  readonly workspaces: ReadonlyArray<Workspace>;
  readonly currentSlug: string;
  readonly open: boolean;
  readonly onToggle: () => void;
}

export function SidebarBrand({ workspaces, currentSlug, open, onToggle }: SidebarBrandProps) {
  const currentWorkspace = resolveCurrentWorkspace(workspaces, currentSlug) ?? workspaces[0];

  if (!currentWorkspace) return null;

  return (
    <div className="flex h-header shrink-0 items-center border-b border-sidebar-border px-2">
      {open ? (
        <>
          <BrandIcon />
          <div className="ml-2 flex-1 min-w-0">
            <WorkspaceSwitcher
              workspaces={workspaces}
              currentWorkspace={currentWorkspace}
              open={open}
            />
          </div>
          <SidebarToggle open={open} onClick={onToggle} />
        </>
      ) : (
        <CollapsedBrand logo={<BrandIcon />} open={open} onToggle={onToggle} />
      )}
    </div>
  );
}
