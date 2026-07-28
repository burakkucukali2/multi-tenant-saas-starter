"use client";

import { useState } from "react";

import { AdminConfirmDialog } from "@components/features/admin/admin-confirm-dialog";
import { PlanRow } from "@components/features/admin/plans-table/plan-row";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@components/ui/table";
import type { AdminPlan } from "@modules/admin/types";
import { useTranslations } from "next-intl";

interface PlansTableProps {
  plans: AdminPlan[];
  onEdit?: (plan: AdminPlan) => void;
  onDeleteComplete: () => void;
  onDelete?: (planId: string) => Promise<void>;
}

export function PlansTable({ plans, onEdit, onDelete, onDeleteComplete }: PlansTableProps) {
  const t = useTranslations("admin.plans");
  const [deletingPlan, setDeletingPlan] = useState<AdminPlan | null>(null);

  async function handleConfirmDelete() {
    if (!deletingPlan || !onDelete) return;
    await onDelete(deletingPlan.id);
    onDeleteComplete();
  }

  const columns = [
    { label: t("columns.plan") },
    { label: t("columns.description") },
    { label: t("columns.billingModel") },
    { label: t("columns.price") },
    { label: t("columns.status") },
    { label: "", className: "w-20" },
  ];

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col, i) => (
              <TableHead key={i} className={col.className}>
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {plans.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="py-10 text-center text-muted-foreground"
              >
                {t("empty")}
              </TableCell>
            </TableRow>
          ) : (
            plans.map(plan => (
              <PlanRow
                key={plan.id}
                plan={plan}
                onEdit={onEdit}
                onDelete={onDelete ? setDeletingPlan : undefined}
              />
            ))
          )}
        </TableBody>
      </Table>

      {onDelete && (
      <AdminConfirmDialog
        open={!!deletingPlan}
        onOpenChange={open => !open && setDeletingPlan(null)}
        title={t("deletePlan.title")}
        description={deletingPlan ? t("deletePlan.description", { name: deletingPlan.name }) : ""}
        confirmLabel={t("deletePlan.confirm")}
        confirmVariant="destructive"
        onConfirm={handleConfirmDelete}
      />
      )}
    </>
  );
}
