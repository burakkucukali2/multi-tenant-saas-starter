"use client";

import { useState } from "react";

import { Button } from "@components/ui/button";
import { SubscriptionStatusCard } from "@components/ui/subscription-status-card";
import { usePaymentMethods } from "@modules/billing/hooks/usePaymentMethods";
import type { Subscription } from "@modules/billing/types";
import { AlertTriangleIcon, LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { AddPaymentMethodDialog } from "./add-payment-method-dialog";
import { formatPaymentMethodLabel } from "./payment-method-format";

interface PaymentRecoveryPanelProps {
  workspaceSlug: string;
  subscription: Subscription;
  canManage: boolean;
}

export function PaymentRecoveryPanel({
  workspaceSlug,
  subscription,
  canManage,
}: PaymentRecoveryPanelProps) {
  const t = useTranslations("settings.billing.paymentRecovery");
  const [addOpen, setAddOpen] = useState(false);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string | null>(null);
  const {
    paymentMethods,
    isLoading,
    mutationLoading,
    createSetupIntent,
    completeSetupIntent,
    retryInvoice,
  } = usePaymentMethods(workspaceSlug, canManage);

  const invoiceId = subscription.last_failed_invoice_id;
  const showRecovery =
    canManage &&
    !!invoiceId &&
    (subscription.status === "past_due" || subscription.status === "upgrade_pending");

  if (!showRecovery) {
    return null;
  }

  async function handleRetry() {
    if (!invoiceId) return;
    await retryInvoice(invoiceId, selectedPaymentMethodId ?? undefined);
  }

  const activePaymentMethodId =
    selectedPaymentMethodId ?? paymentMethods.find((paymentMethod) => paymentMethod.isDefault)?.id;

  return (
    <div className="space-y-4">
      <SubscriptionStatusCard
        variant="warning"
        icon={<AlertTriangleIcon />}
        title={t("title")}
        description={t("description")}
      />
      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircleIcon className="size-4 animate-spin" />
          <span>{t("loading")}</span>
        </div>
      ) : (
        <div className="space-y-2">
          {paymentMethods.map((paymentMethod) => (
            <label
              key={paymentMethod.id}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3"
            >
              <input
                type="radio"
                name="recovery-payment-method"
                checked={activePaymentMethodId === paymentMethod.id}
                onChange={() => setSelectedPaymentMethodId(paymentMethod.id)}
              />
              <span className="text-sm">{formatPaymentMethodLabel(paymentMethod)}</span>
            </label>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => setAddOpen(true)}>
          {t("addNewCard")}
        </Button>
        <Button size="sm" disabled={mutationLoading || isLoading} onClick={handleRetry}>
          {mutationLoading ? <LoaderCircleIcon className="size-4 animate-spin" /> : t("retryPayment")}
        </Button>
      </div>
      <AddPaymentMethodDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        createSetupIntent={createSetupIntent}
        onComplete={completeSetupIntent}
      />
    </div>
  );
}
