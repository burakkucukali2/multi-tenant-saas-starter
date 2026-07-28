import { useFormatter } from "next-intl";

import type { WorkspaceInvoice } from "@modules/billing/types";

type InvoiceMoneyFormatter = Pick<ReturnType<typeof useFormatter>, "number">;

export function formatInvoiceAmount(
  invoice: Pick<WorkspaceInvoice, "amountDue" | "amountPaid" | "status">
): number {
  if (invoice.status === "paid" || invoice.status === "refunded") {
    return invoice.amountPaid;
  }

  return invoice.amountDue;
}

export function formatInvoiceMoney(
  amount: number,
  currency: string,
  formatter: InvoiceMoneyFormatter
): string {
  return formatter.number(amount / 100, {
    style: "currency",
    currency: currency.toUpperCase(),
  });
}

export function formatInvoiceDisplayNumber(invoice: WorkspaceInvoice): string {
  return invoice.number ?? invoice.id;
}
