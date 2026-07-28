"use client";

import { Button } from "@components/ui/button";
import type { WorkspaceInvoice } from "@modules/billing/types";
import { LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface InvoiceRowActionsProps {
  invoice: WorkspaceInvoice;
  canManage: boolean;
  loading: boolean;
  onRetry: (invoiceId: string) => void;
}

export function InvoiceRowActions({
  invoice,
  canManage,
  loading,
  onRetry,
}: InvoiceRowActionsProps) {
  const t = useTranslations("settings.billing.invoices");

  return (
    <div className="flex flex-wrap items-center gap-2">
      {invoice.hostedInvoiceUrl && (
        <Button variant="outline" size="sm" asChild>
          <a href={invoice.hostedInvoiceUrl} target="_blank" rel="noreferrer">
            {t("view")}
          </a>
        </Button>
      )}
      {invoice.invoicePdf && (
        <Button variant="ghost" size="sm" asChild>
          <a href={invoice.invoicePdf} target="_blank" rel="noreferrer">
            {t("download")}
          </a>
        </Button>
      )}
      {canManage && invoice.canRetry && (
        <Button
          variant="secondary"
          size="sm"
          disabled={loading}
          onClick={() => onRetry(invoice.id)}
        >
          {loading ? <LoaderCircleIcon className="size-4 animate-spin" /> : t("retry")}
        </Button>
      )}
    </div>
  );
}
