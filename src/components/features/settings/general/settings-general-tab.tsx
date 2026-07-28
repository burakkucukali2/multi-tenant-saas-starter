"use client";

import { useTranslations } from "next-intl";
import { Button } from "@components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@components/ui/card";
import { Input } from "@components/ui/input";
import type { Workspace } from "@modules/workspace/types";
import { useWorkspace } from "@modules/workspace/hooks/useWorkspace";

import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

export function SettingsGeneralTab({ workspace }: { workspace: Workspace }) {
  const t = useTranslations("settings.general");
  const { name, onNameChange, saveName, isDirty, isValid, loading, error } =
    useWorkspace({
      slug: workspace.slug,
      workspaceId: workspace.id,
      initialName: workspace.name,
      messages: {
        nameUpdated: t("workspaceNameUpdated"),
        nameUpdateFailed: t("workspaceNameUpdateFailed"),
        workspaceDeleted: t("workspaceDeleted"),
        deleteFailed: t("workspaceDeleteFailed"),
      },
    });

  return (
    <div className="space-y-6">
      <SettingsTabTitleGroup title={t("title")} subtitle={t("description")} />

      <Card>
        <CardHeader>
          <CardTitle>{t("workspaceDetails")}</CardTitle>
          <CardDescription>{t("workspaceDetailsDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="workspace-name" className="text-sm font-medium">
              {t("workspaceName")}
            </label>
            <Input
              id="workspace-name"
              value={name}
              onChange={e => onNameChange(e.target.value)}
              placeholder={t("workspaceNamePlaceholder")}
              aria-invalid={!isValid && name.length > 0 ? true : undefined}
            />
            {!isValid && name.length > 0 && (
              <p className="text-xs text-destructive">{t("workspaceNameEmpty")}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="workspace-slug" className="text-sm font-medium">
              {t("slug")}
            </label>
            <Input
              id="workspace-slug"
              value={workspace.slug}
              readOnly
              className="text-muted-foreground"
            />
            <p className="text-xs text-muted-foreground">{t("slugDescription")}</p>
          </div>

          {error.save && <p className="text-sm text-destructive">{error.save}</p>}
        </CardContent>
        <CardFooter className="justify-end">
          <Button onClick={saveName} disabled={!isDirty || !isValid || loading.save}>
            {loading.save ? t("saving") : t("saveChanges")}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
