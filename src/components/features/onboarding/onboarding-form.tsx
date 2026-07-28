"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  type OnboardingActionResult,
  completeOnboardingAction,
} from "@modules/auth/auth.actions";
import {
  buildOnboardingSchema,
  type OnboardingInput,
} from "@modules/auth/schema/onboarding.schema";
import { FormActions } from "@components/ui/form-actions";
import {
  FormDescription,
  FormField,
  FormLabel,
  FormSection,
} from "@components/ui/form-section";
import { Input } from "@components/ui/input";
import { useTranslations } from "next-intl";

function normalizeWorkspaceName(value: string) {
  return value
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

export function OnboardingForm() {
  const t = useTranslations("auth.onboarding");
  const tValidation = useTranslations("auth.onboarding.validation");
  const [isPending, startTransition] = useTransition();

  const schema = buildOnboardingSchema({
    fullNameMin: tValidation("fullNameMin"),
    fullNameMax: tValidation("fullNameMax"),
    workspaceNameMin: tValidation("workspaceNameMin"),
    workspaceNameMax: tValidation("workspaceNameMax"),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<OnboardingInput>({
    resolver: zodResolver(schema),
    defaultValues: { full_name: "", workspace_name: "" },
  });

  function onSubmit(data: OnboardingInput) {
    const formData = new FormData();
    formData.set("full_name", data.full_name);
    formData.set("workspace_name", data.workspace_name);
    startTransition(async () => {
      await completeOnboardingAction(null as OnboardingActionResult, formData);
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <FormSection>
        <FormField>
          <FormLabel htmlFor="full_name">{t("fullName")}</FormLabel>
          <Input
            id="full_name"
            placeholder={t("fullNamePlaceholder")}
            className="h-9"
            aria-invalid={!!errors.full_name}
            aria-describedby={errors.full_name ? "full_name-error" : undefined}
            {...register("full_name")}
          />
          {errors.full_name ? (
            <p id="full_name-error" className="text-xs text-destructive">
              {errors.full_name.message}
            </p>
          ) : (
            <FormDescription>{t("fullNameDescription")}</FormDescription>
          )}
        </FormField>

        <div className="h-px bg-border" />

        <FormField>
          <FormLabel htmlFor="workspace_name">{t("workspaceName")}</FormLabel>
          <Input
            id="workspace_name"
            placeholder={t("workspaceNamePlaceholder")}
            className="h-9"
            aria-invalid={!!errors.workspace_name}
            aria-describedby={errors.workspace_name ? "workspace_name-error" : undefined}
            {...register("workspace_name", {
              onChange: e => {
                const normalized = normalizeWorkspaceName(e.target.value);
                e.target.value = normalized;
                setValue("workspace_name", normalized, { shouldValidate: true });
              },
            })}
          />
          {errors.workspace_name ? (
            <p id="workspace_name-error" className="text-xs text-destructive">
              {errors.workspace_name.message}
            </p>
          ) : (
            <FormDescription>{t("workspaceNameDescription")}</FormDescription>
          )}
        </FormField>
      </FormSection>

      <FormActions
        loading={isPending}
        onSubmit={handleSubmit(onSubmit)}
        submitText={t("createWorkspace")}
        loadingText={t("creatingWorkspace")}
        showCancel={false}
        className="mt-2"
      />
    </form>
  );
}
