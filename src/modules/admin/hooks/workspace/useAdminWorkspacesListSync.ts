"use client";

import { useCallback } from "react";

import { getAdminWorkspacesAction } from "@modules/admin/admin.actions";
import { useAdminSsrListSync } from "@modules/admin/hooks/_shared/useAdminSsrListSync";
import type { AdminWorkspace } from "@modules/admin/types";
import { useSearchParams } from "next/navigation";

const PAGE_SIZE = 30;

export function useAdminWorkspacesListSync(initialWorkspaces: AdminWorkspace[]) {
  const searchParams = useSearchParams();

  const fetchWorkspaces = useCallback(async () => {
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const result = await getAdminWorkspacesAction({
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
      search: searchParams.get("search") || undefined,
    });
    return result.workspaces;
  }, [searchParams]);

  return useAdminSsrListSync(initialWorkspaces, fetchWorkspaces);
}
