"use client";

import { AdminConfirmDialog } from "@components/features/admin/admin-confirm-dialog";
import { PromoCodesEmptyState } from "@components/features/admin/promo-codes/promo-codes-table/empty-state";
import { PromoCodeRow } from "@components/features/admin/promo-codes/promo-codes-table/promo-code-row";
import { usePromoCodeActions } from "@components/features/admin/promo-codes/promo-codes-table/use-promo-code-actions";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@components/ui/table";
import type { AdminPromoCode } from "@modules/admin/types";
import { useTranslations } from "next-intl";

interface PromoCodesTableProps {
  promoCodes: AdminPromoCode[];
  onDeactivate?: (id: string) => Promise<void>;
  onReactivate?: (id: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onEdit?: (promo: AdminPromoCode) => void;
}

export function PromoCodesTable({
  promoCodes,
  onDeactivate,
  onReactivate,
  onDelete,
  onEdit,
}: PromoCodesTableProps) {
  const t = useTranslations("admin.promoCodes");
  const canManage = Boolean(onDeactivate && onReactivate && onDelete && onEdit);
  const { togglingId, confirmDeleteId, handleToggle, handleDelete, requestDelete, cancelDelete } =
    usePromoCodeActions({
      onDeactivate: onDeactivate ?? (async () => undefined),
      onReactivate: onReactivate ?? (async () => undefined),
      onDelete: onDelete ?? (async () => undefined),
    });

  const columns = [
    { label: t("columns.code") },
    { label: t("columns.discount") },
    { label: t("columns.redemptions") },
    { label: t("columns.expires") },
    { label: t("columns.status") },
    { label: t("columns.referralOwner") },
    { label: t("columns.stripeCoupon") },
    { label: t("columns.actions"), className: "w-28 text-right" },
  ];

  if (promoCodes.length === 0) {
    return <PromoCodesEmptyState />;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map(col => (
              <TableHead key={col.label} className={col.className}>
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {promoCodes.map(promo => (
            <PromoCodeRow
              key={promo.id}
              promo={promo}
              isToggling={togglingId === promo.id}
              onToggle={canManage ? handleToggle : undefined}
              onDeleteRequest={canManage ? requestDelete : undefined}
              onEdit={onEdit}
            />
          ))}
        </TableBody>
      </Table>

      {canManage && onDelete && (
      <AdminConfirmDialog
        open={!!confirmDeleteId}
        onOpenChange={open => !open && cancelDelete()}
        title={t("deleteDialog.title")}
        description={t("deleteDialog.description")}
        confirmLabel={t("deleteDialog.confirm")}
        confirmVariant="destructive"
        onConfirm={() => (confirmDeleteId ? handleDelete(confirmDeleteId) : Promise.resolve())}
      />
      )}
    </>
  );
}
