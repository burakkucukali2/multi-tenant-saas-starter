"use client";

import { Button } from "@components/ui/button";
import type { SavedPaymentMethod } from "@modules/billing/types";
import { useTranslations } from "next-intl";

import { PaymentMethodBrandMark } from "./payment-method-brand-mark";
import { formatPaymentMethodLabel } from "./payment-method-format";

interface UpgradePaymentMethodPickerProps {
  paymentMethods: SavedPaymentMethod[];
  selectedPaymentMethodId: string | null;
  showAllMethods: boolean;
  onSelect: (paymentMethodId: string) => void;
  onToggleShowAll: () => void;
}

function UpgradePaymentMethodOption({
  paymentMethod,
  checked,
  onSelect,
}: {
  paymentMethod: SavedPaymentMethod;
  checked: boolean;
  onSelect: (paymentMethodId: string) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-background px-3 py-2.5">
      <input
        type="radio"
        name="upgrade-payment-method"
        checked={checked}
        onChange={() => onSelect(paymentMethod.id)}
      />
      <PaymentMethodBrandMark brand={paymentMethod.brand} className="size-8 shrink-0" />
      <span className="min-w-0 flex-1 text-sm">{formatPaymentMethodLabel(paymentMethod)}</span>
    </label>
  );
}

export function UpgradePaymentMethodPicker({
  paymentMethods,
  selectedPaymentMethodId,
  showAllMethods,
  onSelect,
  onToggleShowAll,
}: UpgradePaymentMethodPickerProps) {
  const t = useTranslations("settings.billing.planChangeDialog");
  const defaultPaymentMethod =
    paymentMethods.find((paymentMethod) => paymentMethod.isDefault) ?? paymentMethods[0] ?? null;
  const activePaymentMethodId = selectedPaymentMethodId ?? defaultPaymentMethod?.id ?? null;

  if (!defaultPaymentMethod) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-muted/10 px-4 py-3 text-sm text-muted-foreground">
        {t("noPaymentMethod")}
      </p>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
      <p className="text-sm font-medium">{t("paymentMethodTitle")}</p>
      {!showAllMethods ? (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2.5">
          <PaymentMethodBrandMark brand={defaultPaymentMethod.brand} className="size-8 shrink-0" />
          <span className="min-w-0 flex-1 text-sm text-muted-foreground">
            {formatPaymentMethodLabel(defaultPaymentMethod)}
          </span>
        </div>
      ) : (
        <div className="space-y-2">
          {paymentMethods.map((paymentMethod) => (
            <UpgradePaymentMethodOption
              key={paymentMethod.id}
              paymentMethod={paymentMethod}
              checked={activePaymentMethodId === paymentMethod.id}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
      {paymentMethods.length > 1 && (
        <Button variant="link" className="h-auto px-0 py-0" onClick={onToggleShowAll}>
          {showAllMethods ? t("useDefaultCard") : t("useAnotherCard")}
        </Button>
      )}
    </div>
  );
}
