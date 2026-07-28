"use client";

import { Badge } from "@components/ui/badge";
import { cn } from "@lib/utils";
import type { SavedPaymentMethod } from "@modules/billing/types";
import { useFormatter, useTranslations } from "next-intl";

import { PaymentMethodBrandMark } from "./payment-method-brand-mark";
import {
  formatPaymentMethodExpiry,
  getPaymentMethodBrandLabel,
} from "./payment-method-format";
import { PaymentMethodRowMenu } from "./payment-method-row-menu";

interface PaymentMethodRowProps {
  paymentMethod: SavedPaymentMethod;
  canManage: boolean;
  loading: boolean;
  isOnlyPaymentMethod: boolean;
  onMakeDefault: (paymentMethodId: string) => void;
  onRemove: (paymentMethodId: string) => void;
}

export function PaymentMethodRow({
  paymentMethod,
  canManage,
  loading,
  isOnlyPaymentMethod,
  onMakeDefault,
  onRemove,
}: PaymentMethodRowProps) {
  const t = useTranslations("settings.billing.paymentMethods");
  const formatter = useFormatter();
  const showRemoveHint = isOnlyPaymentMethod && paymentMethod.isDefault;
  const brandLabel = getPaymentMethodBrandLabel(paymentMethod.brand);

  return (
    <div
      className={cn(
        "px-4 py-4 transition-colors hover:bg-muted/40",
        paymentMethod.isDefault && "bg-muted/15"
      )}
    >
      <div className="flex items-start gap-4">
        <PaymentMethodBrandMark brand={paymentMethod.brand} />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium tracking-tight">
              {t("cardSummary", {
                brand: brandLabel,
                last4: paymentMethod.last4,
              })}
            </p>
            {paymentMethod.isDefault && (
              <Badge variant="secondary" className="rounded-full px-2 py-0 text-[11px]">
                {t("defaultBadge")}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {t("expires", {
              date: formatPaymentMethodExpiry(paymentMethod, formatter),
            })}
          </p>
        </div>
        {canManage && (
          <PaymentMethodRowMenu
            paymentMethod={paymentMethod}
            loading={loading}
            onMakeDefault={onMakeDefault}
            onRemove={onRemove}
          />
        )}
      </div>
      {showRemoveHint && (
        <p className="mt-3 border-l-2 border-border pl-3 text-sm text-muted-foreground">
          {t("onlyCardRemoveHint")}
        </p>
      )}
    </div>
  );
}
