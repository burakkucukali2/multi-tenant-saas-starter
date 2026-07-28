"use client";

import { useTranslations } from "next-intl";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@components/ui/card";
import { useWorkspace } from "@modules/workspace/hooks/useWorkspace";
import type { Workspace } from "@modules/workspace/types";
import { AlertTriangleIcon } from "lucide-react";

import { DeleteWorkspaceDialog } from "./delete-workspace-dialog";

interface DeleteWorkspaceSectionProps {
  workspace: Workspace;
  isOwner: boolean;
}

export function DeleteWorkspaceSection({ workspace, isOwner }: DeleteWorkspaceSectionProps) {
  const t = useTranslations("settings.danger");
  const tGeneral = useTranslations("settings.general");
  const { deleteWorkspace, loading } = useWorkspace({
    slug: workspace.slug,
    workspaceId: workspace.id,
    initialName: workspace.name,
    messages: {
      nameUpdated: tGeneral("workspaceNameUpdated"),
      nameUpdateFailed: tGeneral("workspaceNameUpdateFailed"),
      workspaceDeleted: tGeneral("workspaceDeleted"),
      deleteFailed: tGeneral("workspaceDeleteFailed"),
    },
  });

  return (
    <Card className="border-destructive/40 ring-destructive/20">
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangleIcon className="size-4 text-destructive" />
          </div>
          <div>
            <CardTitle className="text-destructive">{t("deleteWorkspace")}</CardTitle>
            <CardDescription className="mt-1">
              {t.rich("deleteWorkspaceDescription", {
                workspaceName: workspace.name,
                strong: (chunks) => <strong>{chunks}</strong>,
              })}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!isOwner ? (
          <p className="text-sm text-muted-foreground">{t("onlyOwnerCanDelete")}</p>
        ) : (
          <DeleteWorkspaceDialog
            workspaceName={workspace.name}
            loading={loading.delete}
            onDelete={deleteWorkspace}
          />
        )}
      </CardContent>
    </Card>
  );
}
