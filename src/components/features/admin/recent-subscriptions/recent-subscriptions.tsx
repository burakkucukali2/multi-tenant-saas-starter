import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@components/ui/card";
import type { SubscriptionViewModel } from "@modules/admin/types";

import { EmptyState } from "./empty-state";
import { SubscriptionItem } from "./subscription-item";

interface RecentSubscriptionsProps {
  subscriptions: SubscriptionViewModel[];
}

export function RecentSubscriptions({ subscriptions }: RecentSubscriptionsProps) {
  const t = useTranslations("admin");

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>{t("recentSubscriptions")}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {subscriptions.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="divide-y divide-border">
            {subscriptions.map(sub => (
              <SubscriptionItem key={sub.id} sub={sub} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
