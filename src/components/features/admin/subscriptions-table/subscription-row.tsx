"use client";

import { useState } from "react";

import { useAdminCapabilities } from "@components/layout/admin/admin-capabilities-provider";
import { Button } from "@components/ui/button";
import { CopyButton } from "@components/ui/copy-button";
import { TableCell, TableRow } from "@components/ui/table";
import type { AdminSubscription } from "@modules/admin/types";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";

import { formatDate } from "@lib/formatters/date";

import { PriceCell } from "./price-cell";
import { StatusCell } from "./status-cell";
import { SubscriptionBillingV2Cells } from "./subscription-billing-v2-cells";
import { StripeCustomerCell } from "./stripe-customer-cell";
import { WorkspaceCell } from "./workspace-cell";

const CancelSubscriptionDialog = dynamic(
  () => import("./cancel-subscription-dialog").then(m => ({ default: m.CancelSubscriptionDialog })),
  { ssr: false }
);

const ManageScheduledSubscriptionDialog = dynamic(
  () =>
    import("./manage-scheduled-subscription-dialog").then(m => ({
      default: m.ManageScheduledSubscriptionDialog,
    })),
  { ssr: false }
);

interface SubscriptionRowProps {
  sub: AdminSubscription;
}

export function SubscriptionRow({ sub }: SubscriptionRowProps) {
  const t = useTranslations("admin.billing");
  const capabilities = useAdminCapabilities();
  const canManageBilling = capabilities.updateBilling;
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [manageDialogOpen, setManageDialogOpen] = useState(false);

  const isFullyCanceled = sub.status === "canceled";
  const isPendingCancellation = sub.cancel_at_period_end && !isFullyCanceled;

  return (
    <>
      <TableRow>
        <TableCell>
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-xs text-muted-foreground">{sub.id.slice(0, 8)}...</span>
            <CopyButton value={sub.id} title={t("copyId")} />
          </div>
        </TableCell>
        <WorkspaceCell name={sub.workspace_name} slug={sub.workspace_slug} />
        <PriceCell
          planName={sub.plan_name}
          priceAmount={sub.price_amount}
          currency={sub.currency}
          interval={sub.plan_interval}
        />
        <StatusCell status={sub.status} cancelAtPeriodEnd={sub.cancel_at_period_end} />
        <TableCell className="text-muted-foreground">
          {formatDate(sub.current_period_end)}
        </TableCell>
        <StripeCustomerCell customerId={sub.stripe_customer_id} />
        <SubscriptionBillingV2Cells subscription={sub} />
        <TableCell className="text-muted-foreground">{formatDate(sub.created_at)}</TableCell>
        <TableCell>
          {canManageBilling &&
            (isPendingCancellation ? (
              <Button variant="outline" size="sm" onClick={() => setManageDialogOpen(true)}>
                {t("actions.manage")}
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="text-destructive hover:text-destructive"
                disabled={isFullyCanceled}
                onClick={() => setCancelDialogOpen(true)}
              >
                {t("actions.cancel")}
              </Button>
            ))}
        </TableCell>
      </TableRow>

      <CancelSubscriptionDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        subscriptionId={sub.id}
        stripeSubscriptionId={sub.stripe_subscription_id}
        workspaceName={sub.workspace_name}
      />

      <ManageScheduledSubscriptionDialog
        open={manageDialogOpen}
        onOpenChange={setManageDialogOpen}
        subscriptionId={sub.id}
        stripeSubscriptionId={sub.stripe_subscription_id}
        workspaceName={sub.workspace_name}
      />
    </>
  );
}
