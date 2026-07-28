"use client";

import { getUpcomingInvoicePreviewAction } from "@modules/billing/billing.actions";
import { useQuery } from "@tanstack/react-query";

export function useUpcomingInvoice(workspaceSlug: string, enabled: boolean) {
  const { data, isLoading } = useQuery({
    queryKey: ["upcoming-invoice", workspaceSlug],
    queryFn: () => getUpcomingInvoicePreviewAction(workspaceSlug),
    enabled,
  });

  return {
    upcomingInvoice: data ?? null,
    isLoading,
  };
}
