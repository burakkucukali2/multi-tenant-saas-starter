"use client";

import { useState } from "react";

import { usePaymentMethods } from "@modules/billing/hooks/usePaymentMethods";

export function useUpgradePaymentMethodSelection(
  workspaceSlug: string,
  enabled: boolean
) {
  const [showAllMethods, setShowAllMethods] = useState(false);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string | null>(null);
  const { paymentMethods } = usePaymentMethods(workspaceSlug, enabled);

  return {
    paymentMethods,
    showAllMethods,
    selectedPaymentMethodId,
    setSelectedPaymentMethodId,
    toggleShowAllMethods: () => setShowAllMethods((value) => !value),
  };
}
