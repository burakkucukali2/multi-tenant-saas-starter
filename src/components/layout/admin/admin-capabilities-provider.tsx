"use client";

import { createContext, useContext } from "react";

import type { PlatformCapabilities } from "@lib/rbac/platform";

const AdminCapabilitiesContext = createContext<PlatformCapabilities | null>(null);

interface AdminCapabilitiesProviderProps {
  capabilities: PlatformCapabilities;
  children: React.ReactNode;
}

export function AdminCapabilitiesProvider({
  capabilities,
  children,
}: AdminCapabilitiesProviderProps) {
  return (
    <AdminCapabilitiesContext.Provider value={capabilities}>
      {children}
    </AdminCapabilitiesContext.Provider>
  );
}

export function useAdminCapabilities(): PlatformCapabilities {
  const capabilities = useContext(AdminCapabilitiesContext);
  if (!capabilities) {
    throw new Error("useAdminCapabilities must be used within AdminCapabilitiesProvider");
  }
  return capabilities;
}
