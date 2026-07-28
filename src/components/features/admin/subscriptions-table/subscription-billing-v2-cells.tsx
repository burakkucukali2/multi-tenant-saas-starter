import { TableCell } from "@components/ui/table";
import { formatDate } from "@lib/formatters/date";
import type { AdminSubscription } from "@modules/admin/types";

import { StripeResourceIdCell } from "./stripe-resource-id-cell";

interface SubscriptionBillingV2CellsProps {
  subscription: Pick<
    AdminSubscription,
  "default_stripe_payment_method_id" | "last_failed_invoice_id" | "last_payment_failed_at"
  >;
}

export function SubscriptionBillingV2Cells({ subscription }: SubscriptionBillingV2CellsProps) {
  return (
    <>
      <StripeResourceIdCell resourceId={subscription.default_stripe_payment_method_id} />
      <StripeResourceIdCell resourceId={subscription.last_failed_invoice_id} />
      <TableCell className="text-muted-foreground">
        {subscription.last_payment_failed_at
          ? formatDate(subscription.last_payment_failed_at)
          : "—"}
      </TableCell>
    </>
  );
}
