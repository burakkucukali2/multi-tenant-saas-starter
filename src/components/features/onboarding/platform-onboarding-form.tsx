"use client";

import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";

import { useClientMounted } from "@lib/hooks/use-client-mounted";
import { routing } from "@/i18n/routing";
import {
  type PlatformOnboardingActionResult,
  completePlatformOnboardingAction,
} from "@modules/auth/auth.actions";
import {
  buildPlatformOnboardingSchema,
  type PlatformOnboardingInput,
} from "@modules/auth/schema/platform-onboarding.schema";
import { FormActions } from "@components/ui/form-actions";
import { FormField, FormLabel, FormSection } from "@components/ui/form-section";
import { Input } from "@components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@components/ui/tabs";

export function PlatformOnboardingForm() {
  const t = useTranslations("auth.platformOnboarding");
  const tValidation = useTranslations("auth.platformOnboarding.validation");
  const locale = useLocale();
  const { theme, setTheme } = useTheme();
  const mounted = useClientMounted();
  const [isPending, startTransition] = useTransition();
  const activeTheme = mounted ? (theme ?? "system") : "system";

  const schema = buildPlatformOnboardingSchema({
    fullNameMin: tValidation("fullNameMin"),
    fullNameMax: tValidation("fullNameMax"),
  });

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<PlatformOnboardingInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: "",
      preferred_locale: locale as PlatformOnboardingInput["preferred_locale"],
    },
  });

  const preferredLocale = useWatch({ control, name: "preferred_locale" });

  function onSubmit(data: PlatformOnboardingInput) {
    const formData = new FormData();
    formData.set("full_name", data.full_name);
    if (data.preferred_locale) formData.set("preferred_locale", data.preferred_locale);
    startTransition(async () => {
      const result = await completePlatformOnboardingAction(
        null as PlatformOnboardingActionResult,
        formData
      );
      if (result && "errors" in result && result.errors) return;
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
            {...register("full_name")}
          />
          {errors.full_name ? (
            <p className="text-xs text-destructive">{errors.full_name.message}</p>
          ) : null}
        </FormField>
        <FormField>
          <FormLabel>{t("language")}</FormLabel>
          <Select
            value={preferredLocale ?? locale}
            onValueChange={v => setValue("preferred_locale", v as PlatformOnboardingInput["preferred_locale"])}
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {routing.locales.map(loc => (
                <SelectItem key={loc} value={loc}>
                  {t(`languages.${loc}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField>
          <FormLabel>{t("theme")}</FormLabel>
          <Tabs value={activeTheme} onValueChange={mounted ? setTheme : undefined}>
            <TabsList className="w-full">
              <TabsTrigger value="light" className="flex-1">
                {t("themeLight")}
              </TabsTrigger>
              <TabsTrigger value="dark" className="flex-1">
                {t("themeDark")}
              </TabsTrigger>
              <TabsTrigger value="system" className="flex-1">
                {t("themeSystem")}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </FormField>
      </FormSection>
      <FormActions
        loading={isPending}
        onSubmit={handleSubmit(onSubmit)}
        submitText={t("continue")}
        loadingText={t("continuing")}
        showCancel={false}
      />
    </form>
  );
}
