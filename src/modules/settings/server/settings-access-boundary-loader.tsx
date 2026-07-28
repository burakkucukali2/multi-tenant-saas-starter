import { SettingsAccessBoundary } from "@components/features/settings/settings-access-boundary";
import { getSettingsAccessContext } from "@modules/settings/server/getSettingsAccessContext";
import type { ReactNode } from "react";

interface SettingsAccessBoundaryLoaderProps {
  slug: string;
  children: ReactNode;
}

export async function SettingsAccessBoundaryLoader({
  slug,
  children,
}: SettingsAccessBoundaryLoaderProps) {
  const { role, capabilities, workspace } = await getSettingsAccessContext(slug);

  return (
    <SettingsAccessBoundary role={role} capabilities={capabilities} workspace={workspace}>
      {children}
    </SettingsAccessBoundary>
  );
}
