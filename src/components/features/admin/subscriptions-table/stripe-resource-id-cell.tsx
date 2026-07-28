import { memo } from "react";

import { TableCell } from "@components/ui/table";

const STRIPE_ID_DISPLAY_LENGTH = 18;

interface StripeResourceIdCellProps {
  resourceId: string | null;
}

export const StripeResourceIdCell = memo(function StripeResourceIdCell({
  resourceId,
}: StripeResourceIdCellProps) {
  if (!resourceId) {
    return <TableCell className="text-muted-foreground">—</TableCell>;
  }

  return (
    <TableCell className="text-xs text-muted-foreground">
      <code className="rounded bg-muted px-1 py-0.5 font-mono">
        {resourceId.slice(0, STRIPE_ID_DISPLAY_LENGTH)}…
      </code>
    </TableCell>
  );
});
