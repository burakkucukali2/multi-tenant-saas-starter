"use client";

import { useCallback, useMemo, useState } from "react";

import { toast } from "@lib/toast";
import {
  completeSetupIntentAction,
  createSetupIntentAction,
  listPaymentMethodsAction,
  removePaymentMethodAction,
  retryInvoicePaymentAction,
  setDefaultPaymentMethodAction,
} from "@modules/billing/billing.actions";
import type { SavedPaymentMethod } from "@modules/billing/types";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

export function usePaymentMethods(workspaceSlug: string, enabled: boolean) {
  const queryClient = useQueryClient();
  const t = useTranslations("settings.billing.paymentMethods");
  const [mutationLoading, setMutationLoading] = useState(false);

  const queryKey = useMemo(() => ["payment-methods", workspaceSlug] as const, [workspaceSlug]);

  const { data, isPending, refetch } = useQuery({
    queryKey,
    queryFn: () => listPaymentMethodsAction(workspaceSlug),
    enabled,
    placeholderData: keepPreviousData,
  });

  const paymentMethods = data ?? [];
  const isLoading = isPending && data === undefined;

  const invalidate = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey });
  }, [queryClient, queryKey]);

  const createSetupIntent = useCallback(async (): Promise<string> => {
    const { clientSecret } = await createSetupIntentAction(workspaceSlug);
    return clientSecret;
  }, [workspaceSlug]);

  async function completeSetupIntent(setupIntentId: string): Promise<void> {
    setMutationLoading(true);
    try {
      await completeSetupIntentAction(workspaceSlug, setupIntentId, true);
      await invalidate();
      toast.success(t("addSuccess"), { id: "payment-method" });
    } catch (error) {
      toast.error(t("actionFailed"), { id: "payment-method" });
      throw error;
    } finally {
      setMutationLoading(false);
    }
  }

  async function setDefault(paymentMethodId: string): Promise<void> {
    setMutationLoading(true);
    try {
      await setDefaultPaymentMethodAction(workspaceSlug, paymentMethodId);
      await invalidate();
      toast.success(t("defaultUpdated"), { id: "payment-method" });
    } catch {
      toast.error(t("actionFailed"), { id: "payment-method" });
    } finally {
      setMutationLoading(false);
    }
  }

  async function remove(paymentMethodId: string): Promise<void> {
    setMutationLoading(true);
    try {
      await removePaymentMethodAction(workspaceSlug, paymentMethodId);
      await invalidate();
      toast.success(t("removeSuccess"), { id: "payment-method" });
    } catch {
      toast.error(t("actionFailed"), { id: "payment-method" });
    } finally {
      setMutationLoading(false);
    }
  }

  async function retryInvoice(
    invoiceId: string,
    paymentMethodId?: string
  ): Promise<"paid" | "requires_action" | "failed"> {
    setMutationLoading(true);
    try {
      const result = await retryInvoicePaymentAction(workspaceSlug, invoiceId, paymentMethodId);
      if (result.status === "paid") {
        toast.success(t("retrySuccess"), { id: "payment-retry" });
        await invalidate();
      } else if (result.status === "failed") {
        toast.error(t("retryFailed"), { id: "payment-retry" });
      }
      return result.status;
    } catch {
      toast.error(t("actionFailed"), { id: "payment-retry" });
      return "failed";
    } finally {
      setMutationLoading(false);
    }
  }

  return {
    paymentMethods,
    isLoading,
    mutationLoading,
    refetch,
    createSetupIntent,
    completeSetupIntent,
    setDefault,
    remove,
    retryInvoice,
  };
}

export function getDefaultPaymentMethod(
  paymentMethods: SavedPaymentMethod[]
): SavedPaymentMethod | null {
  return paymentMethods.find((paymentMethod) => paymentMethod.isDefault) ?? paymentMethods[0] ?? null;
}
