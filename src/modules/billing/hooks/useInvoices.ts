"use client";

import { useCallback, useState } from "react";

import { toast } from "@lib/toast";
import {
  listWorkspaceInvoicesAction,
  retryInvoicePaymentAction,
} from "@modules/billing/billing.actions";
import type { WorkspaceInvoice } from "@modules/billing/types";
import { useInfiniteQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

const PAGE_SIZE = 20;

export function useInvoices(workspaceSlug: string, enabled: boolean) {
  const queryClient = useQueryClient();
  const t = useTranslations("settings.billing.invoices");
  const [mutationLoading, setMutationLoading] = useState(false);

  const {
    data,
    isPending,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["workspace-invoices", workspaceSlug],
    queryFn: ({ pageParam }) =>
      listWorkspaceInvoicesAction(workspaceSlug, {
        limit: PAGE_SIZE,
        startingAfter: pageParam,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? (lastPage.nextStartingAfter ?? undefined) : undefined,
    enabled,
    placeholderData: keepPreviousData,
  });

  const invoices = (data?.pages.flatMap((page) => page.invoices) ?? []) as WorkspaceInvoice[];
  const isLoading = isPending && data === undefined;

  const invalidate = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["workspace-invoices", workspaceSlug] });
  }, [queryClient, workspaceSlug]);

  async function retryInvoice(invoiceId: string): Promise<void> {
    setMutationLoading(true);
    try {
      const result = await retryInvoicePaymentAction(workspaceSlug, invoiceId);
      if (result.status === "paid") {
        toast.success(t("retrySuccess"), { id: "invoice-retry" });
        await invalidate();
      } else if (result.status === "failed") {
        toast.error(t("retryFailed"), { id: "invoice-retry" });
      } else {
        toast.error(t("retryRequiresAction"), { id: "invoice-retry" });
      }
    } catch {
      toast.error(t("actionFailed"), { id: "invoice-retry" });
    } finally {
      setMutationLoading(false);
    }
  }

  return {
    invoices,
    isLoading,
    isFetchingNextPage,
    hasMore: hasNextPage ?? false,
    mutationLoading,
    loadMore: fetchNextPage,
    retryInvoice,
    refetch,
    error,
  };
}
