"use client";

import { PlatformAdminTableRow } from "@components/features/admin/platform-admins/platform-admin-row";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@components/ui/table";
import type { PlatformCapabilities, PlatformRole } from "@lib/rbac/platform";
import type { PlatformAdminRow } from "@modules/platform-admins/types";
import { useTranslations } from "next-intl";

interface PlatformAdminsTableProps {
  admins: PlatformAdminRow[];
  callerRole: PlatformRole;
  capabilities: PlatformCapabilities;
  removingAdminId: string | null;
  onUpdateRole: (adminId: string, role: PlatformRole) => void;
  onDisable: (adminId: string) => void;
  onEnable: (adminId: string) => void;
  onRemove: (adminId: string) => Promise<void>;
}

export function PlatformAdminsTable({
  admins,
  callerRole,
  capabilities,
  removingAdminId,
  onUpdateRole,
  onDisable,
  onEnable,
  onRemove,
}: PlatformAdminsTableProps) {
  const t = useTranslations("admin.platformAdmins");

  if (admins.length === 0) {
    return <p className="p-6 text-sm text-muted-foreground">{t("empty")}</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("columns.user")}</TableHead>
          <TableHead>{t("columns.email")}</TableHead>
          <TableHead>{t("columns.role")}</TableHead>
          <TableHead>{t("columns.createdBy")}</TableHead>
          <TableHead>{t("columns.status")}</TableHead>
          <TableHead>{t("columns.createdAt")}</TableHead>
          <TableHead>{t("columns.actions")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {admins.map(admin => (
          <PlatformAdminTableRow
            key={admin.id}
            admin={admin}
            callerRole={callerRole}
            capabilities={capabilities}
            removingAdminId={removingAdminId}
            onUpdateRole={onUpdateRole}
            onDisable={onDisable}
            onEnable={onEnable}
            onRemove={onRemove}
          />
        ))}
      </TableBody>
    </Table>
  );
}
