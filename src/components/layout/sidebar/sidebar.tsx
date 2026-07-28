"use client";

import { SidebarContent } from "@components/layout/sidebar/sidebar-content";
import { CommonSidebar, SIDEBAR_APP_SHELL } from "@components/shared/common-sidebar";
import type { Subscription } from "@modules/billing/types";

interface Workspace {
  id: string;
  name: string;
  slug: string;
}

interface SidebarProps {
  workspaces: Workspace[];
  currentSlug: string;
  workspaceId: string | null;
  initialSubscription: Subscription | null;
  canManageBilling: boolean;
  open: boolean;
  onClose: () => void;
  onToggle: () => void;
}

export function Sidebar({
  workspaces,
  currentSlug,
  workspaceId,
  initialSubscription,
  canManageBilling,
  open,
  onClose,
  onToggle,
}: SidebarProps) {
  return (
    <CommonSidebar
      {...SIDEBAR_APP_SHELL}
      open={open}
      showOverlay={open}
      onOverlayClick={onClose}
    >
      <SidebarContent
        workspaces={workspaces}
        currentSlug={currentSlug}
        workspaceId={workspaceId}
        initialSubscription={initialSubscription}
        canManageBilling={canManageBilling}
        open={open}
        onToggle={onToggle}
      />
    </CommonSidebar>
  );
}
