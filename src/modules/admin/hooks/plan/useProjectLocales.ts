"use client";

import { getProjectLocalesAction } from "@modules/admin/admin.actions";
import type { ProjectLocale } from "@modules/admin/types";
import { useQuery } from "@tanstack/react-query";

export const projectLocalesQueryKey = ["admin", "project-locales"] as const;

export function useProjectLocales(initialData?: ProjectLocale[]) {
  return useQuery<ProjectLocale[]>({
    queryKey: projectLocalesQueryKey,
    queryFn: getProjectLocalesAction,
    initialData,
    staleTime: 5 * 60 * 1000,
  });
}
