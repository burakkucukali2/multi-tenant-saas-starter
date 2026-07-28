"use client";

import { useCallback } from "react";

import type { Workspace } from "@components/layout/types";
import { useSidebarNavPush } from "@components/shared/sidebar-nav";
import { WorkspaceAvatar } from "@components/shared/workspace-switcher/workspace-avatar";
import { WorkspaceSwitcherName } from "@components/shared/workspace-switcher/workspace-switcher-name";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@components/ui/select";
import { LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { ROUTES } from "@lib/constants/routes";
import { cn } from "@lib/utils";

interface WorkspaceSelectProps {
  readonly workspaces: ReadonlyArray<Workspace>;
  readonly currentWorkspace: Workspace;
}

export function WorkspaceSelect({ workspaces, currentWorkspace }: WorkspaceSelectProps) {
  const tSidebar = useTranslations("sidebar");
  const tWorkspaces = useTranslations("workspaces");
  const { navigateTo, isNavigationPending, isNavigatingTo } = useSidebarNavPush();

  const handleChange = useCallback(
    (slug: string) => {
      if (slug === currentWorkspace.slug) {
        return;
      }
      navigateTo(
        ROUTES.workspace(slug),
        { pathname: "/workspaces/[slug]", params: { slug } },
        false
      );
    },
    [navigateTo, currentWorkspace.slug]
  );

  const initial = currentWorkspace.name.charAt(0).toUpperCase();
  const pending = isNavigationPending;

  return (
    <div
      className={cn(
        "flex items-center gap-2 px-2 py-1 transition-opacity duration-150",
        pending && "opacity-95"
      )}
    >
      <WorkspaceAvatar initial={initial} name={currentWorkspace.name} />
      <div className="min-w-0 flex-1">
        <Select value={currentWorkspace.slug} onValueChange={handleChange} disabled={pending}>
          <SelectTrigger
            size="sm"
            className={cn(
              "flex w-full min-w-0 border-0 bg-transparent px-1.5 shadow-none focus-visible:ring-1 focus-visible:ring-primary text-sm font-medium text-sidebar-foreground h-auto py-0 transition-[transform,opacity] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
              pending && "cursor-wait"
            )}
            aria-label={tSidebar("switchWorkspace")}
            aria-busy={pending}
            aria-current="location"
          >
            <span className="flex min-w-0 flex-1 items-center gap-2">
              {pending && (
                <LoaderCircleIcon
                  className="size-3.5 shrink-0 animate-spin text-sidebar-foreground/80"
                  aria-hidden
                />
              )}
              <WorkspaceSwitcherName
                name={currentWorkspace.name}
                className="text-sm font-medium text-sidebar-foreground"
              />
            </span>
          </SelectTrigger>
          <SelectContent position="popper" align="start">
            {workspaces.map(w => {
              const href = ROUTES.workspace(w.slug);
              const isTarget = isNavigatingTo(href);

              return (
                <SelectItem key={w.id} value={w.slug} disabled={pending && !isTarget}>
                  {w.name}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        {pending && (
          <p className="sr-only" aria-live="polite">
            {tWorkspaces("switchingWorkspace")}
          </p>
        )}
      </div>
    </div>
  );
}
