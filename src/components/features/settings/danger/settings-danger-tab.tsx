"use client";

import { useTranslations } from "next-intl";
import type { WorkspaceCapabilities } from "@lib/rbac/capabilities";
import type { Workspace } from "@modules/workspace/types";

import { DeleteWorkspaceSection } from "./delete-workspace-section";
import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

export function SettingsDangerTab({
  workspace,
  capabilities,
}: {
  workspace: Workspace;
  capabilities: WorkspaceCapabilities;
}) {
  const t = useTranslations("settings.danger");
  const isOwner = capabilities.deleteWorkspace;

  return (
    <div className="space-y-6">
      <SettingsTabTitleGroup title={t("title")} subtitle={t("description")} />

      <DeleteWorkspaceSection workspace={workspace} isOwner={isOwner} />
    </div>
  );
}
