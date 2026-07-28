"use client";

import { useState } from "react";

import { AdminConfirmDialog } from "@components/features/admin/admin-confirm-dialog";
import { EnterpriseFormDialog } from "@components/features/admin/enterprise/enterprise-form-dialog/index";
import { EnterpriseTable } from "@components/features/admin/enterprise/enterprise-table";
import { useEnterpriseActions } from "@components/features/admin/enterprise/useEnterpriseActions";
import { useAdminCapabilities } from "@components/layout/admin/admin-capabilities-provider";
import { Button } from "@components/ui/button";
import { Card, CardContent } from "@components/ui/card";
import type {
  AdminListEnterpriseResult,
  EnterpriseSubscriptionWithMeta,
} from "@modules/enterprise/types";
import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface AdminEnterpriseClientProps {
  initialData: AdminListEnterpriseResult;
  enterprisePlanProductId: string;
}

export function AdminEnterpriseClient({
  initialData,
  enterprisePlanProductId,
}: AdminEnterpriseClientProps) {
  const t = useTranslations("admin.enterprise");
  const capabilities = useAdminCapabilities();
  const canManage = capabilities.manageEnterprise;
  const [data, setData] = useState(initialData);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<EnterpriseSubscriptionWithMeta | null>(null);
  const [removing, setRemoving] = useState<EnterpriseSubscriptionWithMeta | null>(null);

  const { handleAssign, handleUpdate, handleRemove } = useEnterpriseActions(
    enterprisePlanProductId,
    setData,
    editing,
    setRemoving
  );

  function openEdit(item: EnterpriseSubscriptionWithMeta) {
    setEditing(item);
    setFormOpen(true);
  }

  function openAssign() {
    setEditing(null);
    setFormOpen(true);
  }

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {data.total === 1
            ? t("totalCount", { count: data.total })
            : t("totalCountPlural", { count: data.total })}
        </p>
        {canManage && (
          <Button size="sm" onClick={openAssign}>
            <PlusIcon className="mr-1.5 size-4" />
            {t("assign")}
          </Button>
        )}
      </div>

      <Card className="overflow-hidden p-0">
        <CardContent className="p-0">
          <EnterpriseTable
            items={data.enterprise_subscriptions}
            onEdit={canManage ? openEdit : undefined}
            onRemove={canManage ? setRemoving : undefined}
          />
        </CardContent>
      </Card>

      <EnterpriseFormDialog
        open={formOpen}
        onOpenChange={open => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        editing={editing}
        enterprisePlanProductId={enterprisePlanProductId}
        onAssign={handleAssign}
        onUpdate={handleUpdate}
      />

      <AdminConfirmDialog
        open={!!removing}
        onOpenChange={open => !open && setRemoving(null)}
        title={t("removeConfirm")}
        description={t("removeConfirmDesc")}
        confirmLabel={t("remove")}
        confirmVariant="destructive"
        onConfirm={reason => handleRemove(removing, reason)}
      />
    </>
  );
}
