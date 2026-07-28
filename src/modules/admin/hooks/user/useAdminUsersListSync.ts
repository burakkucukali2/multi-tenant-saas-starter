"use client";

import { useCallback } from "react";

import { getAdminUsersAction } from "@modules/admin/admin.actions";
import { useAdminSsrListSync } from "@modules/admin/hooks/_shared/useAdminSsrListSync";
import type { AdminUser } from "@modules/admin/types";
import { useSearchParams } from "next/navigation";

const PAGE_SIZE = 30;

export function useAdminUsersListSync(initialUsers: AdminUser[]) {
  const searchParams = useSearchParams();

  const fetchUsers = useCallback(async () => {
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const result = await getAdminUsersAction({
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
      search: searchParams.get("search") || undefined,
      adminsOnly: searchParams.get("filter") === "admins",
      includeDeleted: searchParams.get("deleted") === "1",
    });
    return result.users;
  }, [searchParams]);

  return useAdminSsrListSync(initialUsers, fetchUsers);
}
