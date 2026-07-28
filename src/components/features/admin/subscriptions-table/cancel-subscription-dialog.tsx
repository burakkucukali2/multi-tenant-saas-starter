"use client";

import { useState, useTransition } from "react";

import { CommonDialog } from "@components/shared/common-dialog";
import { Button } from "@components/ui/button";
import { Label } from "@components/ui/label";
import { Textarea } from "@components/ui/textarea";
import { toast } from "@lib/toast";
import { cancelSubscriptionAction } from "@modules/admin/admin.actions";
import { useTranslations } from "next-intl";

interface CancelSubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subscriptionId: string;
  stripeSubscriptionId: string;
  workspaceName: string;
  onSuccess?: () => void;
}

export function CancelSubscriptionDialog({
  open,
  onOpenChange,
  subscriptionId,
  stripeSubscriptionId,
  workspaceName,
  onSuccess,
}: CancelSubscriptionDialogProps) {
  const t = useTranslations("admin.billing.cancelDialog");
  const [cancelImmediately, setCancelImmediately] = useState(false);
  const [reason, setReason] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(val: boolean) {
    if (!isPending) {
      onOpenChange(val);
      if (!val) {
        setCancelImmediately(false);
        setReason("");
      }
    }
  }

  function handleConfirm() {
    startTransition(async () => {
      try {
        await cancelSubscriptionAction({
          subscriptionId,
          stripeSubscriptionId,
          cancelImmediately,
          reason: reason.trim() || undefined,
        });
        onOpenChange(false);
        setCancelImmediately(false);
        setReason("");
        toast.success(cancelImmediately ? t("successImmediate") : t("successPeriodEnd"));
        onSuccess?.();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : t("error"));
      }
    });
  }

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={t("title")}
      description={t("description", { workspaceName })}
      size="md"
      cancelLabel={t("back")}
      actions={
        <Button variant="destructive" onClick={handleConfirm} disabled={isPending}>
          {isPending
            ? t("cancelling")
            : cancelImmediately
              ? t("cancelImmediately")
              : t("cancelAtPeriodEnd")}
        </Button>
      }
    >
      <div className="space-y-4">
        <label
          htmlFor="cancel-immediately"
          className="flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3"
        >
          <input
            id="cancel-immediately"
            type="checkbox"
            checked={cancelImmediately}
            onChange={e => setCancelImmediately(e.target.checked)}
            disabled={isPending}
            className="mt-0.5 h-4 w-4 shrink-0 accent-destructive"
          />
          <div className="space-y-0.5">
            <Label className="cursor-pointer text-sm font-medium">
              {t("cancelImmediatelyLabel")}
            </Label>
            <p className="text-xs text-muted-foreground">
              {cancelImmediately
                ? t("cancelImmediatelyHintImmediate")
                : t("cancelImmediatelyHintPeriodEnd")}
            </p>
          </div>
        </label>

        <Textarea
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder={t("reasonPlaceholder")}
          rows={3}
          className="resize-none"
          disabled={isPending}
        />

      </div>
    </CommonDialog>
  );
}
