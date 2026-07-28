import { RecentSubscriptions } from "@components/features/admin/recent-subscriptions/index";
import { getAdminRecentSubscriptionsData } from "@modules/admin/server/getAdminRecentSubscriptionsData";

export async function RecentSubscriptionsServer() {
  const subscriptions = await getAdminRecentSubscriptionsData();
  return <RecentSubscriptions subscriptions={subscriptions} />;
}
