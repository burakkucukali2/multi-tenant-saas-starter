"use client";

import { useEffect, useRef, useState } from "react";

import { CommonDialog } from "@components/shared/common-dialog";
import { LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { StripeSetupPaymentForm } from "./stripe-setup-payment-form";

interface AddPaymentMethodDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  createSetupIntent: () => Promise<string>;
  onComplete: (setupIntentId: string) => Promise<void>;
}

interface AddPaymentMethodDialogContentProps {
  createSetupIntent: () => Promise<string>;
  onComplete: (setupIntentId: string) => Promise<void>;
  onClose: () => void;
}

function AddPaymentMethodDialogContent({
  createSetupIntent,
  onComplete,
  onClose,
}: AddPaymentMethodDialogContentProps) {
  const t = useTranslations("settings.billing.paymentMethods");
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const createSetupIntentRef = useRef(createSetupIntent);

  useEffect(() => {
    createSetupIntentRef.current = createSetupIntent;
  }, [createSetupIntent]);

  useEffect(() => {
    let active = true;

    createSetupIntentRef
      .current()
      .then((secret) => {
        if (active) setClientSecret(secret);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleComplete(setupIntentId: string) {
    try {
      await onComplete(setupIntentId);
      onClose();
    } catch {
      return;
    }
  }

  if (loading || !clientSecret) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <LoaderCircleIcon className="size-4 animate-spin" />
        <span>{t("loadingForm")}</span>
      </div>
    );
  }

  return (
    <StripeSetupPaymentForm
      clientSecret={clientSecret}
      onComplete={handleComplete}
      onCancel={onClose}
    />
  );
}

export function AddPaymentMethodDialog({
  open,
  onOpenChange,
  createSetupIntent,
  onComplete,
}: AddPaymentMethodDialogProps) {
  const t = useTranslations("settings.billing.paymentMethods");

  return (
    <CommonDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("addCardTitle")}
      size="md"
      cancelLabel={t("cancel")}
    >
      {open ? (
        <AddPaymentMethodDialogContent
          createSetupIntent={createSetupIntent}
          onComplete={onComplete}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </CommonDialog>
  );
}
