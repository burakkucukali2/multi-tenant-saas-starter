import { memo } from "react";

import { StripeResourceIdCell } from "./stripe-resource-id-cell";

interface StripeCustomerCellProps {
  customerId: string | null;
}

export const StripeCustomerCell = memo(function StripeCustomerCell({
  customerId,
}: StripeCustomerCellProps) {
  return <StripeResourceIdCell resourceId={customerId} />;
});
