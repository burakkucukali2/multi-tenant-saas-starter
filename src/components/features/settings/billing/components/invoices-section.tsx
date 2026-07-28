"use client";

import { Button } from "@components/ui/button";
import { Card, CardContent } from "@components/ui/card";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@components/ui/table";
import { InvoicesTableCardSkeleton } from "@components/features/settings/invoices/invoices-table-card-skeleton";
import { useInvoices } from "@modules/billing/hooks/useInvoices";
import { FileTextIcon, LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { InvoiceTableRow } from "./invoice-table-row";

interface InvoicesSectionProps {
  workspaceSlug: string;
  canManage: boolean;
  enabled: boolean;
}

export function InvoicesSection({ workspaceSlug, canManage, enabled }: InvoicesSectionProps) {
  const t = useTranslations("settings.billing.invoices");
  const {
    invoices,
    isLoading,
    isFetchingNextPage,
    hasMore,
    mutationLoading,
    loadMore,
    retryInvoice,
  } = useInvoices(workspaceSlug, enabled);

  return (
    <section className="space-y-4">
      <Card className="gap-0 overflow-hidden rounded-2xl border border-border/80 py-0 shadow-sm ring-1 ring-border/40 dark:ring-foreground/10">
        <CardContent className="px-0">
          {isLoading ? (
            <InvoicesTableCardSkeleton />
          ) : invoices.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl border border-border/70 bg-muted/70 ring-1 ring-border/40">
                <FileTextIcon className="size-5 text-muted-foreground" />
              </div>
              <p className="mt-4 text-sm font-medium">{t("empty")}</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">{t("emptyDescription")}</p>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="border-border/70 hover:bg-transparent">
                  <TableHead className="h-11 px-4 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {t("columns.invoice")}
                  </TableHead>
                  <TableHead className="h-11 px-4 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {t("columns.date")}
                  </TableHead>
                  <TableHead className="h-11 px-4 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {t("columns.amount")}
                  </TableHead>
                  <TableHead className="h-11 px-4 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {t("columns.status")}
                  </TableHead>
                  <TableHead className="h-11 px-4 text-right text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {t("columns.actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((invoice) => (
                  <InvoiceTableRow
                    key={invoice.id}
                    invoice={invoice}
                    canManage={canManage}
                    loading={mutationLoading}
                    onRetry={retryInvoice}
                  />
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      {hasMore && !isLoading && (
        <div className="flex justify-center">
          <Button variant="outline" disabled={isFetchingNextPage} onClick={() => loadMore()}>
            {isFetchingNextPage ? (
              <LoaderCircleIcon className="size-4 animate-spin" />
            ) : (
              t("loadMore")
            )}
          </Button>
        </div>
      )}
    </section>
  );
}
