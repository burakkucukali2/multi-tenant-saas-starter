"use client";

import { useState } from "react";

import { CommonDialog } from "@components/shared/common-dialog";
import { Button } from "@components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface CancelSubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  periodEnd: string;
  onConfirm: () => Promise<void>;
}

export function CancelSubscriptionDialog({
  open,
  onOpenChange,
  periodEnd,
  onConfirm,
}: CancelSubscriptionDialogProps) {
  const t = useTranslations("settings.billing.cancelDialog");
  const [isPending, setIsPending] = useState(false);

  const date = new Date(periodEnd).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  function handleOpenChange(val: boolean) {
    if (!isPending) onOpenChange(val);
  }

  async function handleConfirm() {
    setIsPending(true);
    try {
      await onConfirm();
    } catch {
    } finally {
      setIsPending(false);
    }
  }

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={t("title")}
      description={t("description", { date })}
      size="sm"
      cancelLabel={t("back")}
      showCancelButton={!isPending}
      actions={
        <Button variant="destructive" onClick={handleConfirm} disabled={isPending}>
          {isPending ? (
            <>
              <LoaderCircleIcon className="animate-spin" />
              <span>{t("confirming")}</span>
            </>
          ) : (
            t("confirm")
          )}
        </Button>
      }
    />
  );
}
