"use client";

import { useState } from "react";

import type { Plan, Subscription } from "@modules/billing/types";

import { CancelSubscriptionDialog } from "./cancel-subscription-dialog";
import { ResumeSubscriptionDialog } from "./resume-subscription-dialog";
import { SubscriptionInfoContent } from "./subscription-info-content";

interface SubscriptionInfoPanelProps {
  subscription: Subscription;
  currentPlan: Plan | null;
  scheduledPlan: Plan | null;
  onCancel: () => Promise<void>;
  onResume: () => Promise<void>;
  canManage: boolean;
  cancelLoading: boolean;
  resumeLoading: boolean;
}

export function SubscriptionInfoPanel(props: SubscriptionInfoPanelProps) {
  const [cancelOpen, setCancelOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  async function handleCancelConfirm() {
    await props.onCancel();
    setCancelOpen(false);
  }

  async function handleResumeConfirm() {
    await props.onResume();
    setResumeOpen(false);
  }

  return (
    <>
      <SubscriptionInfoContent
        subscription={props.subscription}
        currentPlan={props.currentPlan}
        scheduledPlan={props.scheduledPlan}
        canManage={props.canManage}
        cancelLoading={props.cancelLoading}
        resumeLoading={props.resumeLoading}
        onOpenCancel={() => setCancelOpen(true)}
        onOpenResume={() => setResumeOpen(true)}
      />
      {cancelOpen && (
        <CancelSubscriptionDialog
          open
          onOpenChange={setCancelOpen}
          periodEnd={props.subscription.current_period_end}
          onConfirm={handleCancelConfirm}
        />
      )}
      {resumeOpen && (
        <ResumeSubscriptionDialog
          open
          onOpenChange={setResumeOpen}
          onConfirm={handleResumeConfirm}
        />
      )}
    </>
  );
}
