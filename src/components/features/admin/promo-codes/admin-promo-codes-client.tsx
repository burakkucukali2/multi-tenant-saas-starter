"use client";

import { useState } from "react";

import { PromoCodesTable } from "@components/features/admin/promo-codes/promo-codes-table/promo-codes-table";
import { useAdminCapabilities } from "@components/layout/admin/admin-capabilities-provider";
import { Button } from "@components/ui/button";
import { Card, CardContent } from "@components/ui/card";
import { useAdminPromoCodeMutations, useAdminPromoCodes } from "@modules/admin/hooks/useAdmin";
import type {
  AdminPromoCode,
  AdminPromoCodeInput,
  AdminPromoCodeListResult,
  AdminPromoCodeUpdateInput,
} from "@modules/admin/types";
import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";

const PromoCodeFormDialog = dynamic(
  () =>
    import("@components/features/admin/promo-codes/promo-code-form-dialog").then(m => ({
      default: m.PromoCodeFormDialog,
    })),
  { ssr: false }
);

interface AdminPromoCodesClientProps {
  initialData: AdminPromoCodeListResult;
}

export function AdminPromoCodesClient({ initialData }: AdminPromoCodesClientProps) {
  const t = useTranslations("admin.promoCodes");
  const capabilities = useAdminCapabilities();
  const canManage = capabilities.managePromo;
  const { data = initialData } = useAdminPromoCodes({ initialData });
  const mutations = useAdminPromoCodeMutations();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<AdminPromoCode | null>(null);

  async function handleCreate(input: AdminPromoCodeInput) {
    await mutations.create(input);
  }

  async function handleUpdate(input: AdminPromoCodeUpdateInput) {
    if (!editingPromo) return;
    await mutations.update(editingPromo.id, input);
  }

  return (
    <>
      <div className="mb-4 flex items-end justify-between">
        <p className="text-sm text-muted-foreground">
          {data.total === 1
            ? t("totalCount", { count: data.total })
            : t("totalCountPlural", { count: data.total })}
        </p>
        {canManage && (
          <Button size="sm" onClick={() => setCreateDialogOpen(true)}>
            <PlusIcon className="mr-1.5 h-4 w-4" />
            {t("createCode")}
          </Button>
        )}
      </div>

      <Card className="overflow-hidden p-0">
        <CardContent className="p-0">
          <PromoCodesTable
            promoCodes={data.promoCodes}
            onDeactivate={
              canManage ? id => mutations.deactivate(id).then(() => undefined) : undefined
            }
            onReactivate={
              canManage ? id => mutations.reactivate(id).then(() => undefined) : undefined
            }
            onDelete={canManage ? id => mutations.delete(id).then(() => undefined) : undefined}
            onEdit={canManage ? promo => setEditingPromo(promo) : undefined}
          />
        </CardContent>
      </Card>

      <PromoCodeFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSubmit={handleCreate}
      />

      {editingPromo && (
        <PromoCodeFormDialog
          mode="edit"
          promo={editingPromo}
          open={!!editingPromo}
          onOpenChange={open => {
            if (!open) setEditingPromo(null);
          }}
          onSubmit={handleUpdate}
        />
      )}
    </>
  );
}
