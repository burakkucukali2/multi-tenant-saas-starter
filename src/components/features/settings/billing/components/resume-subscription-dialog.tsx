"use client";

import { useState } from "react";

import { CommonDialog } from "@components/shared/common-dialog";
import { Button } from "@components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface ResumeSubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
}

export function ResumeSubscriptionDialog({
  open,
  onOpenChange,
  onConfirm,
}: ResumeSubscriptionDialogProps) {
  const t = useTranslations("settings.billing.resumeDialog");
  const [isPending, setIsPending] = useState(false);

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
      description={t("description")}
      size="sm"
      cancelLabel={t("back")}
      showCancelButton={!isPending}
      actions={
        <Button onClick={handleConfirm} disabled={isPending}>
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
