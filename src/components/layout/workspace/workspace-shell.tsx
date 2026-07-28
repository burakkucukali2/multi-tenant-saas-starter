"use client";

import { useSidebar } from "@components/layout/sidebar/hooks/useSidebar";
import { Sidebar } from "@components/layout/sidebar/sidebar";
import { SidebarToggle } from "@components/layout/sidebar/sidebar-toggle";
import {
  appShellMainClass,
  appShellMobileHeaderClass,
  appShellRootClass,
} from "@design-system/layouts/app-shell";
import type { Subscription } from "@modules/billing/types";

interface Workspace {
  id: string;
  name: string;
  slug: string;
}

interface WorkspaceShellProps {
  workspaces: Workspace[];
  currentSlug: string;
  workspaceId: string | null;
  initialSubscription: Subscription | null;
  canManageBilling: boolean;
  children: React.ReactNode;
}

export function WorkspaceShell({
  workspaces,
  currentSlug,
  workspaceId,
  initialSubscription,
  canManageBilling,
  children,
}: WorkspaceShellProps) {
  const { open, toggle, close } = useSidebar();

  return (
    <div className={appShellRootClass}>
      <Sidebar
        workspaces={workspaces}
        currentSlug={currentSlug}
        workspaceId={workspaceId}
        initialSubscription={initialSubscription}
        canManageBilling={canManageBilling}
        open={open}
        onClose={close}
        onToggle={toggle}
      />
      <div className={appShellMainClass}>
        <header className={appShellMobileHeaderClass}>
          <SidebarToggle onClick={toggle} open={open} />
        </header>
        <main className="flex flex-1 flex-col overflow-hidden">{children}</main>
      </div>
    </div>
  );
}
