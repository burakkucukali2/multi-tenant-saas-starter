"use client";

import { useState, useTransition } from "react";

import { useRouter } from "@/i18n/navigation";
import { Button } from "@components/ui/button";
import { Textarea } from "@components/ui/textarea";
import { cancelSubscriptionAction } from "@modules/admin/admin.actions";
import { useTranslations } from "next-intl";

import { toast } from "@lib/toast";

interface ManageScheduledCancelImmediateStepProps {
  subscriptionId: string;
  stripeSubscriptionId: string;
  workspaceName: string;
  onBack: () => void;
  onRequestClose: () => void;
  setInteractionPending: (pending: boolean) => void;
}

export function ManageScheduledCancelImmediateStep({
  subscriptionId,
  stripeSubscriptionId,
  workspaceName,
  onBack,
  onRequestClose,
  setInteractionPending,
}: ManageScheduledCancelImmediateStepProps) {
  const t = useTranslations("admin.billing");
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    setInteractionPending(true);
    startTransition(async () => {
      try {
        await cancelSubscriptionAction({
          subscriptionId,
          stripeSubscriptionId,
          cancelImmediately: true,
          reason: reason.trim() || undefined,
        });
        toast.success(t("cancelDialog.successImmediate"), { id: "admin-manage-sub-cancel-now" });
        setReason("");
        setInteractionPending(false);
        onRequestClose();
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : t("cancelDialog.error"), {
          id: "admin-manage-sub-cancel-now-err",
        });
        setInteractionPending(false);
      }
    });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {t("manageDialog.cancelConfirmDescription", { workspaceName })}
      </p>
      <Textarea
        value={reason}
        onChange={e => setReason(e.target.value)}
        placeholder={t("cancelDialog.reasonPlaceholder")}
        rows={3}
        className="resize-none"
        disabled={isPending}
      />
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" size="sm" disabled={isPending} onClick={onBack}>
          {t("manageDialog.backToOptions")}
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={isPending}
          onClick={handleConfirm}
        >
          {isPending ? t("cancelDialog.cancelling") : t("cancelDialog.cancelImmediately")}
        </Button>
      </div>
    </div>
  );
}
