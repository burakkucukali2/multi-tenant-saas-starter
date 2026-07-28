"use client";

import { useState } from "react";

import { CommonDialog } from "@components/shared/common-dialog";
import { useTranslations } from "next-intl";

import { ManageScheduledCancelImmediateStep } from "./manage-scheduled-cancel-immediate-step";
import { ManageScheduledReactivateStep } from "./manage-scheduled-reactivate-step";
import { ManageScheduledSubscriptionMenu } from "./manage-scheduled-subscription-menu";

type ManageStep = "menu" | "reactivate" | "cancelImmediate";

interface ManageScheduledSubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subscriptionId: string;
  stripeSubscriptionId: string;
  workspaceName: string;
}

export function ManageScheduledSubscriptionDialog({
  open,
  onOpenChange,
  subscriptionId,
  stripeSubscriptionId,
  workspaceName,
}: ManageScheduledSubscriptionDialogProps) {
  const t = useTranslations("admin.billing");
  const [step, setStep] = useState<ManageStep>("menu");
  const [interactionPending, setInteractionPending] = useState(false);

  function handleOpenChange(val: boolean) {
    if (!val && interactionPending) {
      return;
    }
    if (val) {
      setStep("menu");
    }
    onOpenChange(val);
    if (!val) {
      setStep("menu");
    }
  }

  const title =
    step === "menu"
      ? t("manageDialog.title")
      : step === "reactivate"
        ? t("reactivateDialog.title")
        : t("manageDialog.cancelConfirmTitle");

  const description = step === "menu" ? t("manageDialog.intro", { workspaceName }) : undefined;

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      description={description}
      size="lg"
      scrollable
      showCancelButton={step === "menu"}
      cancelLabel={t("manageDialog.close")}
    >
      {step === "menu" && <ManageScheduledSubscriptionMenu onSelectStep={next => setStep(next)} />}
      {step === "reactivate" && (
        <ManageScheduledReactivateStep
          subscriptionId={subscriptionId}
          stripeSubscriptionId={stripeSubscriptionId}
          workspaceName={workspaceName}
          onBack={() => setStep("menu")}
          onRequestClose={() => handleOpenChange(false)}
          setInteractionPending={setInteractionPending}
        />
      )}
      {step === "cancelImmediate" && (
        <ManageScheduledCancelImmediateStep
          subscriptionId={subscriptionId}
          stripeSubscriptionId={stripeSubscriptionId}
          workspaceName={workspaceName}
          onBack={() => setStep("menu")}
          onRequestClose={() => handleOpenChange(false)}
          setInteractionPending={setInteractionPending}
        />
      )}
    </CommonDialog>
  );
}
