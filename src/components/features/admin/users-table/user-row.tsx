"use client";

import { AuthProviderBadges } from "@components/features/admin/users-table/auth-provider-badges";
import { UserAvatarCell } from "@components/features/admin/users-table/user-avatar-cell";
import { UserEmailCell } from "@components/features/admin/users-table/user-email-cell";
import { Button } from "@components/ui/button";
import { CopyButton } from "@components/ui/copy-button";
import { TableCell, TableRow } from "@components/ui/table";
import type { AdminUser } from "@modules/admin/types";
import { useLocale, useTranslations } from "next-intl";

interface UserRowProps {
  user: AdminUser;
  onView: (userId: string) => void;
}

export function UserRow({ user, onView }: UserRowProps) {
  const t = useTranslations("admin.users");
  const locale = useLocale();
  return (
    <TableRow key={user.id}>
      <TableCell>
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs text-muted-foreground">{user.id.slice(0, 8)}…</span>
          <CopyButton value={user.id} title="Copy user ID" />
        </div>
      </TableCell>
      <UserAvatarCell
        fullName={user.full_name}
        email={user.email}
        isAdmin={user.is_admin}
        isBanned={user.is_banned}
        isDeleted={!!user.deleted_at}
        hasProfile={user.has_profile}
        hasWorkspace={user.workspace_count > 0}
      />
      <UserEmailCell email={user.email} />
      <TableCell className="text-center tabular-nums">{user.workspace_count}</TableCell>
      <TableCell>
        <AuthProviderBadges providers={user.auth_providers} />
      </TableCell>
      <TableCell className="text-muted-foreground">
        {new Date(user.created_at).toLocaleDateString(locale)}
      </TableCell>
      <TableCell>
        <Button variant="link" className="cursor-pointer" size="sm" onClick={() => onView(user.id)}>
          {t("view")}
        </Button>
      </TableCell>
    </TableRow>
  );
}
