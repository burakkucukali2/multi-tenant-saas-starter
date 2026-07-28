"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

import { UserRow } from "@components/features/admin/users-table/user-row";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@components/ui/table";
import { useAdminUserDetail } from "@modules/admin/hooks/useAdmin";
import { useAdminUsersListSync } from "@modules/admin/hooks/user/useAdminUsersListSync";
import type { AdminUser } from "@modules/admin/types";
import { useTranslations } from "next-intl";

const UserDetailDialog = dynamic(
  () => import("../user-detail-dialog/index").then(m => ({ default: m.UserDetailDialog })),
  { ssr: false }
);

interface UsersTableProps {
  users: AdminUser[];
}

export function UsersTable({ users: initialUsers }: UsersTableProps) {
  const t = useTranslations("admin.users");
  const { items: users, syncList } = useAdminUsersListSync(initialUsers);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: detail, isLoading, error } = useAdminUserDetail(selectedUserId);

  function handleView(userId: string) {
    setSelectedUserId(userId);
    setDialogOpen(true);
  }

  function handleOpenChange(open: boolean) {
    setDialogOpen(open);
    if (!open) setSelectedUserId(null);
  }

  const columns = [
    { label: t("columns.userId") },
    { label: t("columns.user") },
    { label: t("columns.email") },
    { label: t("columns.workspaces"), className: "text-center" },
    { label: t("columns.authProvider") },
    { label: t("columns.joined") },
    { className: "w-16" },
  ];

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col, i) => (
              <TableHead key={i} className={col.className}>
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="py-10 text-center text-muted-foreground"
              >
                {t("empty")}
              </TableCell>
            </TableRow>
          )}
          {users.map(user => (
            <UserRow key={user.id} user={user} onView={handleView} />
          ))}
        </TableBody>
      </Table>

      <UserDetailDialog
        open={dialogOpen}
        onOpenChange={handleOpenChange}
        detail={detail ?? null}
        loading={isLoading && !!selectedUserId}
        error={error instanceof Error ? error.message : error ? String(error) : null}
        syncList={syncList}
      />
    </>
  );
}
