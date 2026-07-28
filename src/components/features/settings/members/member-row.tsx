"use client";

import { useTranslations } from "next-intl";
import { Avatar, AvatarFallback, AvatarImage } from "@components/ui/avatar";
import { formatDate } from "@lib/formatters/date";
import { getInitials } from "@lib/formatters/string";
import { hasPermission } from "@lib/rbac/index";
import type { NonOwnerRole, Role } from "@lib/rbac/types";
import type { Member } from "@modules/workspace/types";

import { RemoveMemberDialog } from "./remove-member-dialog";
import { RoleSelector } from "./role-selector";

interface MemberRowProps {
  member: Member;
  currentUserId: string;
  currentUserRole: Role;
  isRemovePending: boolean;
  isRoleUpdatePending: boolean;
  onRemove: (membershipId: string) => Promise<void>;
  onUpdateRole: (membershipId: string, newRole: NonOwnerRole) => Promise<void>;
}

export function MemberRow({
  member,
  currentUserId,
  currentUserRole,
  isRemovePending,
  isRoleUpdatePending,
  onRemove,
  onUpdateRole,
}: MemberRowProps) {
  const t = useTranslations("settings.members");
  const isSelf = member.user_id === currentUserId;
  const isOwnerRow = member.role === "owner";
  const canRemove = hasPermission(currentUserRole, "member:remove") || isSelf;
  const displayName = member.profile?.full_name ?? member.profile?.email ?? "Unknown";
  const email = member.profile?.email ?? "";
  const avatarUrl = member.profile?.avatar_url ?? undefined;

  return (
    <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:gap-3">
      <div className="flex min-w-0 items-start gap-3 sm:flex-1 sm:items-center">
        <Avatar size="default" className="shrink-0">
          <AvatarImage src={avatarUrl} alt={displayName} />
          <AvatarFallback>{getInitials(member.profile?.full_name ?? null, email)}</AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-medium sm:truncate">
            {displayName}
            {isSelf && <span className="ml-1.5 text-xs text-muted-foreground">{t("you")}</span>}
          </p>
          <p className="break-words text-xs text-muted-foreground sm:truncate">{email}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-2 pl-13 text-xs text-muted-foreground sm:pl-0">
        <span className="hidden sm:block">{t("joined", { date: formatDate(member.created_at) })}</span>

        <RoleSelector
          membershipId={member.id}
          currentRole={member.role}
          callerRole={currentUserRole}
          isOwner={isOwnerRow}
          isRoleUpdatePending={isRoleUpdatePending}
          onUpdateRole={onUpdateRole}
        />

        {!isOwnerRow && canRemove && (
          <RemoveMemberDialog
            membershipId={member.id}
            memberName={displayName}
            isSelf={isSelf}
            isPending={isRemovePending}
            onRemove={onRemove}
          />
        )}
      </div>
    </div>
  );
}
