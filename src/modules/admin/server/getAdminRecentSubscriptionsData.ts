import { formatCurrency } from "@lib/formatters/billing";
import { formatDate } from "@lib/formatters/date";
import { getAdminServerContext } from "@lib/server/admin-server";
import { adminListSubscriptionsService } from "@modules/admin/admin.service";
import type { AdminSubscription, SubscriptionViewModel } from "@modules/admin/types";

function toViewModel(sub: AdminSubscription): SubscriptionViewModel {
  const planLabel =
    sub.price_amount != null
      ? `${sub.plan_name} · ${formatCurrency(sub.price_amount, sub.currency)}/${sub.plan_interval}`
      : `${sub.plan_name} · Custom pricing`;

  return {
    id: sub.id,
    workspaceName: sub.workspace_name,
    planLabel,
    status: sub.status,
    createdAt: formatDate(sub.created_at),
  };
}

export async function getAdminRecentSubscriptionsData(): Promise<SubscriptionViewModel[]> {
  const { supabase } = await getAdminServerContext();
  const result = await adminListSubscriptionsService(supabase, { limit: 5, offset: 0 });
  return result.subscriptions.map(toViewModel);
}
