"use client";

import { PlatformAdminRoleBadge } from "@components/features/admin/platform-admins/platform-admin-role-badge";
import { PlatformAdminRowActions } from "@components/features/admin/platform-admins/platform-admin-row-actions";
import { PlatformAdminStatusBadge } from "@components/features/admin/platform-admins/platform-admin-status-badge";
import { UserAvatarCell } from "@components/features/admin/users-table/user-avatar-cell";
import { TableCell, TableRow } from "@components/ui/table";
import { EDITABLE_PLATFORM_ROLES, type PlatformCapabilities, type PlatformRole } from "@lib/rbac/platform";
import type { PlatformAdminRow } from "@modules/platform-admins/types";
import { useLocale, useTranslations } from "next-intl";

interface PlatformAdminRowProps {
  admin: PlatformAdminRow;
  callerRole: PlatformRole;
  capabilities: PlatformCapabilities;
  removingAdminId: string | null;
  onUpdateRole: (adminId: string, role: PlatformRole) => void;
  onDisable: (adminId: string) => void;
  onEnable: (adminId: string) => void;
  onRemove: (adminId: string) => Promise<void>;
}

export function PlatformAdminTableRow({
  admin,
  callerRole,
  capabilities,
  removingAdminId,
  onUpdateRole,
  onDisable,
  onEnable,
  onRemove,
}: PlatformAdminRowProps) {
  const t = useTranslations("admin.platformAdmins");
  const locale = useLocale();
  const disabled = !!admin.disabled_at;
  const isRemoving = removingAdminId === admin.id;
  const createdBy = admin.created_by_name ?? admin.created_by_email ?? "—";
  const createdAt = admin.created_at
    ? new Date(admin.created_at).toLocaleDateString(locale)
    : "—";

  return (
    <TableRow>
      <UserAvatarCell
        fullName={admin.full_name}
        email={admin.email}
        isAdmin
        isBanned={false}
        isDeleted={false}
        hasProfile
        hasWorkspace={false}
      />
      <TableCell className="text-muted-foreground">{admin.email}</TableCell>
      <TableCell>
        {capabilities.updateAdminRoles && admin.role !== "super_admin" ? (
          <select
            value={admin.role}
            onChange={e => onUpdateRole(admin.id, e.target.value as PlatformRole)}
            className="h-7 rounded-md border border-input bg-background px-2 text-xs"
            disabled={isRemoving}
          >
            {EDITABLE_PLATFORM_ROLES.map(r => (
              <option key={r} value={r}>
                {t(`roles.${r}`)}
              </option>
            ))}
          </select>
        ) : (
          <PlatformAdminRoleBadge role={admin.role} />
        )}
      </TableCell>
      <TableCell className="text-muted-foreground text-sm">{createdBy}</TableCell>
      <TableCell>
        <PlatformAdminStatusBadge disabled={disabled} />
      </TableCell>
      <TableCell className="text-muted-foreground text-sm">{createdAt}</TableCell>
      <TableCell>
        <PlatformAdminRowActions
          admin={admin}
          callerRole={callerRole}
          capabilities={capabilities}
          removingAdminId={removingAdminId}
          onDisable={onDisable}
          onEnable={onEnable}
          onRemove={onRemove}
        />
      </TableCell>
    </TableRow>
  );
}
