import { SignOutButton } from "@components/features/auth/sign-out-button";
import type { Subscription } from "@modules/billing/types";

import { SidebarBrand } from "./sidebar-brand";
import { SidebarNav } from "./sidebar-nav";
import { SidebarUpgradeButton } from "./sidebar-upgrade-button";

interface SidebarContentProps {
  workspaces: { id: string; name: string; slug: string }[];
  currentSlug: string;
  workspaceId: string | null;
  initialSubscription: Subscription | null;
  canManageBilling: boolean;
  open: boolean;
  onToggle: () => void;
}

export function SidebarContent({
  workspaces,
  currentSlug,
  workspaceId,
  initialSubscription,
  canManageBilling,
  open,
  onToggle,
}: SidebarContentProps) {
  return (
    <>
      <SidebarBrand workspaces={workspaces} currentSlug={currentSlug} open={open} onToggle={onToggle} />
      <SidebarNav currentSlug={currentSlug} open={open} />
      <div className="shrink-0 space-y-0.5 border-t border-sidebar-border px-2 py-2">
        {workspaceId && canManageBilling && (
          <SidebarUpgradeButton
            workspaceId={workspaceId}
            currentSlug={currentSlug}
            initialSubscription={initialSubscription}
            open={open}
          />
        )}
        <SignOutButton collapsed={!open} />
      </div>
    </>
  );
}
