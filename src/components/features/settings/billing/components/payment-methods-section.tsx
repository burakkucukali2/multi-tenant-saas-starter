"use client";

import { useState } from "react";

import { EmptyState } from "@components/shared/empty-state";
import { Button } from "@components/ui/button";
import { Card, CardContent } from "@components/ui/card";
import { Skeleton } from "@components/ui/skeleton";
import { usePaymentMethods } from "@modules/billing/hooks/usePaymentMethods";
import { CreditCardIcon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { AddPaymentMethodDialog } from "@components/features/settings/billing/components/add-payment-method-dialog";
import { PaymentMethodRow } from "@components/features/settings/billing/components/payment-method-row";

interface PaymentMethodsSectionProps {
  workspaceSlug: string;
  canManage: boolean;
  enabled: boolean;
}

function PaymentMethodsLoadingState() {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-4 py-4">
          <Skeleton className="size-11 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3.5 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PaymentMethodsSection({
  workspaceSlug,
  canManage,
  enabled,
}: PaymentMethodsSectionProps) {
  const t = useTranslations("settings.billing.paymentMethods");
  const [addOpen, setAddOpen] = useState(false);
  const {
    paymentMethods,
    isLoading,
    mutationLoading,
    createSetupIntent,
    completeSetupIntent,
    setDefault,
    remove,
  } = usePaymentMethods(workspaceSlug, enabled);

  const isOnlyPaymentMethod = paymentMethods.length === 1;
  const hasPaymentMethods = paymentMethods.length > 0;

  return (
    <section className="space-y-4">
      <Card className="gap-0 overflow-hidden py-0">
        <CardContent className="px-0">
          {isLoading ? (
            <PaymentMethodsLoadingState />
          ) : !hasPaymentMethods ? (
            <EmptyState
              icon={CreditCardIcon}
              title={t("empty")}
              description={t("emptyDescription")}
              action={
                canManage ? (
                  <Button onClick={() => setAddOpen(true)}>
                    <PlusIcon className="size-4" />
                    {t("addCard")}
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="divide-y divide-border">
              {paymentMethods.map((paymentMethod) => (
                <PaymentMethodRow
                  key={paymentMethod.id}
                  paymentMethod={paymentMethod}
                  canManage={canManage}
                  loading={mutationLoading}
                  isOnlyPaymentMethod={isOnlyPaymentMethod}
                  onMakeDefault={setDefault}
                  onRemove={remove}
                />
              ))}
            </div>
          )}
        </CardContent>
        {canManage && hasPaymentMethods && !isLoading && (
          <div className="border-t border-border bg-muted/20 px-4 py-3">
            <Button
              variant="ghost"
              className="h-10 w-full justify-start gap-2 px-2 text-sm font-medium"
              onClick={() => setAddOpen(true)}
            >
              <PlusIcon className="size-4" />
              {t("addCard")}
            </Button>
          </div>
        )}
      </Card>

      <AddPaymentMethodDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        createSetupIntent={createSetupIntent}
        onComplete={completeSetupIntent}
      />
    </section>
  );
}
