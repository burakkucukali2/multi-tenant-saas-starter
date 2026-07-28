"use client";

import type { EnterpriseFormDialogProps } from "@components/features/admin/enterprise/enterprise-form-dialog/enterprise-form.types";
import {
  MetadataFields,
  OverridesField,
  PricingFields,
  WorkspaceFields,
} from "@components/features/admin/enterprise/enterprise-form-dialog/index";
import { useEnterpriseForm } from "@components/features/admin/enterprise/enterprise-form-dialog/use-enterprise-form";
import { CommonDialog } from "@components/shared/common-dialog";
import { FormActions } from "@components/ui/form-actions";
import { FormProvider } from "react-hook-form";

export function EnterpriseFormDialog(props: EnterpriseFormDialogProps) {
  const { open, onOpenChange } = props;
  const { form, loading, error, isEdit, title, onSubmit } = useEnterpriseForm(props);

  return (
    <CommonDialog
      open={open}
      onOpenChange={openState => !loading && onOpenChange(openState)}
      title={title}
      size="lg"
      scrollable
      showCancelButton={false}
      actions={
        <FormActions
          loading={loading}
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
        />
      }
    >
      <FormProvider {...form}>
        <form
          onSubmit={e => {
            e.preventDefault();
            onSubmit();
          }}
          className="flex flex-col gap-4"
        >
          {!isEdit && <WorkspaceFields />}
          <PricingFields />
          <OverridesField />
          <MetadataFields />

          {error && <p className="text-xs text-destructive">{error}</p>}
        </form>
      </FormProvider>
    </CommonDialog>
  );
}
