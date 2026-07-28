"use client";

import { toast } from "@lib/toast";
import {
  adminAssignEnterpriseSubscriptionAction,
  adminListEnterpriseSubscriptionsAction,
  adminRemoveEnterpriseSubscriptionAction,
  adminUpdateEnterpriseSubscriptionAction,
} from "@modules/enterprise/enterprise.actions";
import type {
  AdminAssignEnterpriseInput,
  AdminListEnterpriseResult,
  AdminUpdateEnterpriseInput,
  EnterpriseSubscriptionWithMeta,
} from "@modules/enterprise/types";
import { useTranslations } from "next-intl";
import { Dispatch, SetStateAction } from "react";

async function refreshData(setData: Dispatch<SetStateAction<AdminListEnterpriseResult>>) {
  const refreshed = await adminListEnterpriseSubscriptionsAction({ limit: 50, offset: 0 });
  setData(refreshed);
}

export function useEnterpriseActions(
  enterprisePlanProductId: string,
  setData: Dispatch<SetStateAction<AdminListEnterpriseResult>>,
  editing: EnterpriseSubscriptionWithMeta | null,
  setRemoving: Dispatch<SetStateAction<EnterpriseSubscriptionWithMeta | null>>
) {
  const t = useTranslations("admin.enterprise");

  async function handleAssign(input: AdminAssignEnterpriseInput) {
    await adminAssignEnterpriseSubscriptionAction({
      workspaceId: input.workspaceId,
      customPriceMonthly: input.customPriceMonthly,
      customPriceYearly: input.customPriceYearly,
      currency: input.currency,
      entitlementOverrides: input.entitlementOverrides,
      contractNotes: input.contractNotes,
      enterprisePlanProductId: input.enterprisePlanProductId ?? enterprisePlanProductId,
    });
    toast.success(t("toasts.assigned"));
    await refreshData(setData);
  }

  async function handleUpdate(input: AdminUpdateEnterpriseInput) {
    await adminUpdateEnterpriseSubscriptionAction({
      enterpriseId: input.enterpriseId,
      workspaceId: editing!.workspace_id,
      customPriceMonthly: input.customPriceMonthly,
      customPriceYearly: input.customPriceYearly,
      currency: input.currency,
      entitlementOverrides: input.entitlementOverrides,
      contractNotes: input.contractNotes,
      enterprisePlanProductId: input.enterprisePlanProductId ?? enterprisePlanProductId,
      reason: input.reason,
    });
    toast.success(t("toasts.updated"));
    await refreshData(setData);
  }

  async function handleRemove(removing: EnterpriseSubscriptionWithMeta | null, reason?: string) {
    if (!removing) return;
    try {
      await adminRemoveEnterpriseSubscriptionAction(removing.id, reason);
      await refreshData(setData);
      toast.success(t("toasts.removed"));
      setRemoving(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("toasts.error"), {
        id: "enterprise-remove",
      });
      throw err;
    }
  }

  return { handleAssign, handleUpdate, handleRemove };
}
