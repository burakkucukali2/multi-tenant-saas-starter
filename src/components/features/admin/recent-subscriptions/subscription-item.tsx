import { SubscriptionStatusBadge } from "@components/features/admin/subscription-status-badge";
import type { SubscriptionViewModel } from "@modules/admin/types";

interface SubscriptionItemProps {
  sub: SubscriptionViewModel;
}

export function SubscriptionItem({ sub }: SubscriptionItemProps) {
  return (
    <li className="flex items-center justify-between px-4 py-3">
      <div>
        <p className="text-sm font-medium">{sub.workspaceName}</p>
        <p className="text-xs text-muted-foreground">{sub.planLabel}</p>
      </div>
      <div className="flex items-center gap-3">
        <SubscriptionStatusBadge status={sub.status} />
        <span className="text-xs text-muted-foreground">{sub.createdAt}</span>
      </div>
    </li>
  );
}
