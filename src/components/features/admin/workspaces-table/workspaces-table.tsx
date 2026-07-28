"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

import { WorkspaceRow } from "@components/features/admin/workspaces-table/workspace-row";

const WorkspaceDetailDialog = dynamic(
  () => import("@components/features/admin/workspace-detail-dialog/index").then(m => ({ default: m.WorkspaceDetailDialog })),
  { ssr: false }
);
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@components/ui/table";
import { useAdminWorkspaceDetail } from "@modules/admin/hooks/useAdmin";
import { useAdminWorkspacesListSync } from "@modules/admin/hooks/workspace/useAdminWorkspacesListSync";
import type { AdminWorkspace } from "@modules/admin/types";
import { useTranslations } from "next-intl";

interface WorkspacesTableProps {
  workspaces: AdminWorkspace[];
}

const WORKSPACE_TABLE_COLUMNS = [
  { key: "workspaceId", className: "" },
  { key: "workspace", className: "" },
  { key: "plan", className: "" },
  { key: "status", className: "" },
  { key: "members", className: "text-center" },
  { key: "created", className: "" },
] as const;

export function WorkspacesTable({ workspaces: initialWorkspaces }: WorkspacesTableProps) {
  const t = useTranslations("admin.workspaces");
  const { items: workspaces, syncList } = useAdminWorkspacesListSync(initialWorkspaces);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: detail, isLoading } = useAdminWorkspaceDetail(selectedWorkspaceId);

  function handleView(workspaceId: string) {
    setSelectedWorkspaceId(workspaceId);
    setDialogOpen(true);
  }

  function handleOpenChange(open: boolean) {
    setDialogOpen(open);
    if (!open) setSelectedWorkspaceId(null);
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            {WORKSPACE_TABLE_COLUMNS.map(({ key, className }) => (
              <TableHead key={key} className={className}>
                {t(`columns.${key}`)}
              </TableHead>
            ))}
            <TableHead className="w-16" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {workspaces.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                {t("empty")}
              </TableCell>
            </TableRow>
          )}
          {workspaces.map(ws => (
            <WorkspaceRow key={ws.id} workspace={ws} onView={handleView} />
          ))}
        </TableBody>
      </Table>

      <WorkspaceDetailDialog
        open={dialogOpen}
        onOpenChange={handleOpenChange}
        detail={detail ?? null}
        loading={isLoading && !!selectedWorkspaceId}
        syncList={syncList}
      />
    </>
  );
}
