"use client";

import { useState } from "react";

import { PlansTable } from "@components/features/admin/plans-table";
import { useAdminCapabilities } from "@components/layout/admin/admin-capabilities-provider";
import { Button } from "@components/ui/button";
import { Card, CardContent } from "@components/ui/card";
import { useAdminPlanMutations, useAdminPlans } from "@modules/admin/hooks/useAdmin";
import type {
  AdminBillingSettings,
  AdminPlan,
  AdminPlanInput,
  ProjectLocale,
} from "@modules/admin/types";
import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";

import { YearlyDiscountSection } from "./yearly-discount-section";

const PlanFormDialog = dynamic(
  () =>
    import("@components/features/admin/plan-form-dialog").then(m => ({
      default: m.PlanFormDialog,
    })),
  { ssr: false }
);

interface AdminPlansClientProps {
  initialPlans: AdminPlan[];
  initialBillingSettings: AdminBillingSettings;
  initialLocales: ProjectLocale[];
}

export function AdminPlansClient({
  initialPlans,
  initialBillingSettings,
  initialLocales,
}: AdminPlansClientProps) {
  const t = useTranslations("admin.plans");
  const capabilities = useAdminCapabilities();
  const { data: plans = [] } = useAdminPlans(initialPlans);
  const mutations = useAdminPlanMutations();
  const canMutatePlans = capabilities.updatePlans;

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<AdminPlan | null>(null);

  function handleAdd() {
    setEditingPlan(null);
    setDialogOpen(true);
  }

  function handleEdit(plan: AdminPlan) {
    setEditingPlan(plan);
    setDialogOpen(true);
  }

  async function handleSubmit(input: AdminPlanInput) {
    if (editingPlan) {
      await mutations.update(editingPlan.id, input);
    } else {
      await mutations.create(input);
    }
  }

  function handleDialogClose(open: boolean) {
    setDialogOpen(open);
    if (!open) setEditingPlan(null);
  }

  return (
    <>
      <div className="mb-4 flex items-end justify-between">
        <p className="text-sm text-muted-foreground">
          {plans.length === 1
            ? t("totalCount", { count: plans.length })
            : t("totalCountPlural", { count: plans.length })}
        </p>
        {canMutatePlans && (
          <Button size="sm" onClick={handleAdd}>
            <PlusIcon className="mr-1.5 h-4 w-4" />
            {t("addPlan")}
          </Button>
        )}
      </div>

      {capabilities.updateBilling && (
        <div className="mb-6">
          <YearlyDiscountSection initialBillingSettings={initialBillingSettings} />
        </div>
      )}

      <Card className="overflow-hidden p-0">
        <CardContent className="p-0">
          <PlansTable
            plans={plans}
            onEdit={canMutatePlans ? handleEdit : undefined}
            onDelete={canMutatePlans ? mutations.delete : undefined}
            onDeleteComplete={() => {}}
          />
        </CardContent>
      </Card>

      {canMutatePlans && (
        <PlanFormDialog
          open={dialogOpen}
          onOpenChange={handleDialogClose}
          plan={editingPlan}
          onSubmit={handleSubmit}
          initialLocales={initialLocales}
        />
      )}
    </>
  );
}
