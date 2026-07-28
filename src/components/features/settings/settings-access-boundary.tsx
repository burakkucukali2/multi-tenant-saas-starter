"use client";

import type { WorkspaceCapabilities } from "@lib/rbac/capabilities";
import type { Role } from "@lib/rbac/types";
import type { Workspace } from "@modules/workspace/types";
import { SettingsAccessProvider } from "@modules/settings/settings-access-context";
import type { ReactNode } from "react";

interface SettingsAccessBoundaryProps {
  role: Role;
  capabilities: WorkspaceCapabilities;
  workspace: Workspace;
  children: ReactNode;
}

export function SettingsAccessBoundary({
  role,
  capabilities,
  workspace,
  children,
}: SettingsAccessBoundaryProps) {
  return (
    <SettingsAccessProvider role={role} capabilities={capabilities} workspace={workspace}>
      {children}
    </SettingsAccessProvider>
  );
}

