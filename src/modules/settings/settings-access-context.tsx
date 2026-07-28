"use client";

import type { WorkspaceCapabilities } from "@lib/rbac/capabilities";
import type { Role } from "@lib/rbac/types";
import type { Workspace } from "@modules/workspace/types";
import { createContext, useContext, type ReactNode } from "react";

type SettingsAccessContextValue = {
  role: Role;
  capabilities: WorkspaceCapabilities;
  workspace: Workspace;
};

const SettingsAccessContext = createContext<SettingsAccessContextValue | null>(null);

type SettingsAccessProviderProps = SettingsAccessContextValue & {
  children: ReactNode;
};

export function SettingsAccessProvider({
  role,
  capabilities,
  workspace,
  children,
}: SettingsAccessProviderProps) {
  return (
    <SettingsAccessContext.Provider value={{ role, capabilities, workspace }}>
      {children}
    </SettingsAccessContext.Provider>
  );
}

export function useSettingsAccess(): SettingsAccessContextValue {
  const value = useContext(SettingsAccessContext);

  if (!value) {
    throw new Error("useSettingsAccess must be used within SettingsAccessProvider");
  }

  return value;
}

