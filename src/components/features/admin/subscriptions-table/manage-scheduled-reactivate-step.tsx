"use client";

import { useState, useTransition } from "react";

import { useRouter } from "@/i18n/navigation";
import { Button } from "@components/ui/button";
import { Textarea } from "@components/ui/textarea";
import { reactivateSubscriptionAction } from "@modules/admin/admin.actions";
import { useTranslations } from "next-intl";

import { toast } from "@lib/toast";

interface ManageScheduledReactivateStepProps {
  subscriptionId: string;
  stripeSubscriptionId: string;
  workspaceName: string;
  onBack: () => void;
  onRequestClose: () => void;
  setInteractionPending: (pending: boolean) => void;
}

export function ManageScheduledReactivateStep({
  subscriptionId,
  stripeSubscriptionId,
  workspaceName,
  onBack,
  onRequestClose,
  setInteractionPending,
}: ManageScheduledReactivateStepProps) {
  const t = useTranslations("admin.billing");
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    setInteractionPending(true);
    startTransition(async () => {
      try {
        await reactivateSubscriptionAction({
          subscriptionId,
          stripeSubscriptionId,
          reason: reason.trim() || undefined,
        });
        toast.success(t("manageDialog.reactivateSuccess"), { id: "admin-manage-sub-reactivate" });
        setReason("");
        setInteractionPending(false);
        onRequestClose();
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : t("cancelDialog.error"), {
          id: "admin-manage-sub-reactivate-err",
        });
        setInteractionPending(false);
      }
    });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {t("reactivateDialog.description", { workspaceName })}
      </p>
      <Textarea
        value={reason}
        onChange={e => setReason(e.target.value)}
        placeholder={t("reactivateDialog.reasonPlaceholder")}
        rows={3}
        className="resize-none"
        disabled={isPending}
      />
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" size="sm" disabled={isPending} onClick={onBack}>
          {t("manageDialog.backToOptions")}
        </Button>
        <Button type="button" size="sm" disabled={isPending} onClick={handleConfirm}>
          {isPending ? t("reactivateDialog.reactivating") : t("reactivateDialog.reactivate")}
        </Button>
      </div>
    </div>
  );
}
