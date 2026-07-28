"use client";

import {
  MEMBER_ROLES,
  type MemberRole,
} from "@components/features/admin/workspace-detail-dialog/workspace-member-management/types";
import { Button } from "@components/ui/button";
import { cn } from "@lib/utils";
import type { AdminWorkspaceMember } from "@modules/admin/types";
import { MailIcon, Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";

interface MemberListProps {
  members: AdminWorkspaceMember[];
  readOnly?: boolean;
  onRemove?: (member: AdminWorkspaceMember) => void;
  onRoleChange?: (member: AdminWorkspaceMember, role: MemberRole) => void;
  isChangingRole?: boolean;
  allowOwnerRole?: boolean;
}

export function MemberList({
  members,
  readOnly = false,
  onRemove,
  onRoleChange,
  isChangingRole = false,
  allowOwnerRole = false,
}: MemberListProps) {
  const t = useTranslations("admin.workspaceDetailDialog");

  return (
    <ul className="max-h-64 space-y-1.5 overflow-y-auto">
      {members.length === 0 ? (
        <li className="py-4 text-center text-sm text-muted-foreground">{t("noMembers")}</li>
      ) : (
        members.map(member => (
          <MemberRow
            key={member.id}
            member={member}
            readOnly={readOnly}
            onRemove={onRemove}
            onRoleChange={onRoleChange}
            isChangingRole={isChangingRole}
            allowOwnerRole={allowOwnerRole}
          />
        ))
      )}
    </ul>
  );
}

interface MemberRowProps {
  member: AdminWorkspaceMember;
  readOnly: boolean;
  onRemove?: (member: AdminWorkspaceMember) => void;
  onRoleChange?: (member: AdminWorkspaceMember, role: MemberRole) => void;
  isChangingRole: boolean;
  allowOwnerRole: boolean;
}

function MemberRow({
  member,
  readOnly,
  onRemove,
  onRoleChange,
  isChangingRole,
  allowOwnerRole,
}: MemberRowProps) {
  const t = useTranslations("admin.workspaceDetailDialog");
  const roleOptions = allowOwnerRole
    ? MEMBER_ROLES
    : MEMBER_ROLES.filter(role => role !== "owner");

  return (
    <li className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{member.full_name ?? member.email}</p>
        <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
          <MailIcon className="size-3 shrink-0" />
          {member.email}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {readOnly ? (
          <span className="rounded-md border border-border bg-muted/40 px-2 py-1 text-xs capitalize">
            {member.role}
          </span>
        ) : (
          <>
            <select
              value={member.role}
              onChange={e => onRoleChange?.(member, e.target.value as MemberRole)}
              disabled={isChangingRole}
              className={cn(
                "rounded-md border border-border bg-background px-2 py-1 text-xs",
                "focus:outline-none focus:ring-1 focus:ring-ring",
                "disabled:cursor-not-allowed disabled:opacity-50"
              )}
            >
              {roleOptions.map(role => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>

            <Button
              variant="ghost"
              size="sm"
              className="size-7 p-0 text-muted-foreground hover:text-destructive"
              onClick={() => onRemove?.(member)}
              title={t("removeMember")}
            >
              <Trash2Icon className="size-3.5" />
            </Button>
          </>
        )}
      </div>
    </li>
  );
}
