"use client";

import { Badge } from "@components/ui/badge";
import { canEditMemberRole } from "@lib/rbac";
import { ROLE_LABELS } from "@lib/rbac/constants";
import type { NonOwnerRole, Role } from "@lib/rbac/types";
import { useTranslations } from "next-intl";

const NON_OWNER_ROLES = (Object.keys(ROLE_LABELS) as Role[]).filter(
  (r): r is NonOwnerRole => r !== "owner"
);

interface RoleSelectorProps {
  membershipId: string;
  currentRole: Role;
  callerRole: Role;
  isOwner: boolean;
  isRoleUpdatePending?: boolean;
  onUpdateRole: (membershipId: string, newRole: NonOwnerRole) => Promise<void>;
}

export function RoleSelector({
  membershipId,
  currentRole,
  callerRole,
  isOwner,
  isRoleUpdatePending = false,
  onUpdateRole,
}: RoleSelectorProps) {
  const t = useTranslations("common.roles");
  const canEdit = canEditMemberRole(callerRole, currentRole, isOwner);

  if (!canEdit || isRoleUpdatePending) {
    return (
      <Badge
        variant="outline"
        className="capitalize"
        aria-busy={isRoleUpdatePending || undefined}
      >
        {t(currentRole as "owner" | "admin" | "member")}
      </Badge>
    );
  }

  function handleChange(newRole: NonOwnerRole) {
    onUpdateRole(membershipId, newRole);
  }

  return (
    <select
      value={currentRole}
      onChange={e => handleChange(e.target.value as NonOwnerRole)}
      className="h-7 rounded-md border border-input bg-background px-2 text-xs text-foreground scheme-light dark:scheme-dark outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
    >
      {NON_OWNER_ROLES.map(role => (
        <option key={role} value={role}>{t(role)}</option>
      ))}
    </select>
  );
}
