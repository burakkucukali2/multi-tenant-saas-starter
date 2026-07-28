"use client";

import { useCallback } from "react";

import { useAdminSsrListSync } from "@modules/admin/hooks/_shared/useAdminSsrListSync";
import { listPlatformAdminsReadAction } from "@modules/platform-admins/platform-admins.actions";
import type { PlatformAdminRow } from "@modules/platform-admins/types";
import { useSearchParams } from "next/navigation";

const PAGE_SIZE = 30;

export function usePlatformAdminsListSync(initialAdmins: PlatformAdminRow[]) {
  const searchParams = useSearchParams();

  const fetchAdmins = useCallback(async () => {
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const result = await listPlatformAdminsReadAction({
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
      search: searchParams.get("search") || undefined,
    });
    return result.admins;
  }, [searchParams]);

  return useAdminSsrListSync(initialAdmins, fetchAdmins);
}
