import { SubscriptionRow } from "@components/features/admin/subscriptions-table/subscription-row";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@components/ui/table";
import type { AdminSubscription } from "@modules/admin/types";
import { getTranslations } from "next-intl/server";

interface SubscriptionsTableProps {
  subscriptions: AdminSubscription[];
}

export async function SubscriptionsTable({ subscriptions }: SubscriptionsTableProps) {
  const t = await getTranslations("admin.billing");

  const columns = [
    { key: "subscription_id", label: t("columns.subscriptionId") },
    { key: "workspace", label: t("columns.workspace") },
    { key: "plan", label: t("columns.plan") },
    { key: "status", label: t("columns.status") },
    { key: "period_end", label: t("columns.periodEnd") },
    { key: "stripe_customer", label: t("columns.stripeCustomer") },
    { key: "default_payment_method", label: t("columns.defaultPaymentMethod") },
    { key: "last_failed_invoice", label: t("columns.lastFailedInvoice") },
    { key: "last_payment_failed_at", label: t("columns.lastPaymentFailedAt") },
    { key: "created", label: t("columns.created") },
    { key: "actions", label: "" },
  ];

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map(col => (
            <TableHead key={col.key}>{col.label}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {subscriptions.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={columns.length}
              className="py-10 text-center text-muted-foreground"
            >
              {t("empty")}
            </TableCell>
          </TableRow>
        ) : (
          subscriptions.map(sub => <SubscriptionRow key={sub.id} sub={sub} />)
        )}
      </TableBody>
    </Table>
  );
}
