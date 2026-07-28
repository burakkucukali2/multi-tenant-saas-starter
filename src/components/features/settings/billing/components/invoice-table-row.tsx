"use client";

import { TableCell, TableRow } from "@components/ui/table";
import type { WorkspaceInvoice } from "@modules/billing/types";
import { useFormatter, useTranslations } from "next-intl";

import {
  formatInvoiceAmount,
  formatInvoiceDisplayNumber,
  formatInvoiceMoney,
} from "./invoice-format";
import { InvoiceRowActions } from "./invoice-row-actions";
import { InvoiceStatusBadge } from "./invoice-status-badge";

interface InvoiceTableRowProps {
  invoice: WorkspaceInvoice;
  canManage: boolean;
  loading: boolean;
  onRetry: (invoiceId: string) => void;
}

export function InvoiceTableRow({
  invoice,
  canManage,
  loading,
  onRetry,
}: InvoiceTableRowProps) {
  const t = useTranslations("settings.billing.invoices");
  const formatter = useFormatter();
  const amount = formatInvoiceAmount(invoice);
  const amountLabel = formatInvoiceMoney(amount, invoice.currency, formatter);
  const periodLabel =
    invoice.periodStart && invoice.periodEnd
      ? t("period", {
          start: formatter.dateTime(new Date(invoice.periodStart), { dateStyle: "medium" }),
          end: formatter.dateTime(new Date(invoice.periodEnd), { dateStyle: "medium" }),
        })
      : null;

  return (
    <TableRow className="border-border/70 transition-colors hover:bg-muted/30">
      <TableCell className="px-4 py-4 align-top whitespace-normal">
        <div className="space-y-1">
          <p className="font-medium text-foreground">{formatInvoiceDisplayNumber(invoice)}</p>
          {periodLabel && <p className="text-xs text-muted-foreground">{periodLabel}</p>}
        </div>
      </TableCell>
      <TableCell className="px-4 py-4 align-top text-sm text-foreground">
        {formatter.dateTime(new Date(invoice.createdAt), { dateStyle: "medium" })}
      </TableCell>
      <TableCell className="px-4 py-4 align-top whitespace-normal">
        <div className="space-y-1">
          <p className="font-medium text-foreground">{amountLabel}</p>
          {invoice.paymentMethodSummary && (
            <p className="text-xs text-muted-foreground">
              {t("paymentMethod", { method: invoice.paymentMethodSummary })}
            </p>
          )}
        </div>
      </TableCell>
      <TableCell className="px-4 py-4 align-top">
        <InvoiceStatusBadge status={invoice.status} />
      </TableCell>
      <TableCell className="px-4 py-4 align-top text-right">
        <InvoiceRowActions
          invoice={invoice}
          canManage={canManage}
          loading={loading}
          onRetry={onRetry}
        />
      </TableCell>
    </TableRow>
  );
}
