"use client";

import { useState } from "react";

import { UserDetailDialog } from "@components/features/admin/user-detail-dialog/index";
import { AuditLogRow } from "@components/features/admin/audit-logs/audit-logs-table/audit-log-row";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@components/ui/table";
import { useAdminUserDetail } from "@modules/admin/hooks/useAdmin";
import type { AdminAuditLog } from "@modules/admin/types";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

interface AuditLogsTableProps {
  logs: AdminAuditLog[];
}

export function AuditLogsTable({ logs }: AuditLogsTableProps) {
  const t = useTranslations("admin.auditLog");
  const router = useRouter();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: detail, isLoading, error } = useAdminUserDetail(selectedUserId);

  function handleManageUser(userId: string) {
    setSelectedUserId(userId);
    setDialogOpen(true);
  }

  function handleOpenChange(open: boolean) {
    setDialogOpen(open);
    if (!open) setSelectedUserId(null);
  }

  const columns = [
    t("columns.action"),
    t("columns.target"),
    t("columns.admin"),
    t("columns.reason"),
    t("columns.date"),
    "",
  ];

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col, i) => (
              <TableHead key={`${col}-${i}`}>{col}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="py-10 text-center text-muted-foreground"
              >
                {t("empty")}
              </TableCell>
            </TableRow>
          )}
          {logs.map(log => (
            <AuditLogRow key={log.id} log={log} onManageUser={handleManageUser} />
          ))}
        </TableBody>
      </Table>

      <UserDetailDialog
        open={dialogOpen}
        onOpenChange={handleOpenChange}
        detail={detail ?? null}
        loading={isLoading && !!selectedUserId}
        error={error instanceof Error ? error.message : error ? String(error) : null}
        syncList={() => {
          router.refresh();
        }}
      />
    </>
  );
}
