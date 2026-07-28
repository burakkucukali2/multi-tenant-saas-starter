import type { ReactNode } from "react";

import { SettingsNavShell } from "@components/features/settings/settings-nav-shell";

export default function WorkspaceSettingsLayout({ children }: { children: ReactNode }) {
  return <SettingsNavShell>{children}</SettingsNavShell>;
}
