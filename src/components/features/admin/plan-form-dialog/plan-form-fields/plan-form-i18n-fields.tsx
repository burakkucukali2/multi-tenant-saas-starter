"use client";

import { useState } from "react";

import type { PlanFormErrors } from "@modules/admin/schema/plan.schema";
import type { FormState } from "@components/features/admin/plan-form-dialog/utils";
import { Input } from "@components/ui/input";
import { Textarea } from "@components/ui/textarea";
import { cn } from "@lib/utils";
import { useProjectLocales } from "@modules/admin/hooks/useAdmin";
import type { ProjectLocale } from "@modules/admin/hooks/useAdmin";
import { GlobeIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface FieldProps {
  form: FormState;
  errors: PlanFormErrors;
  setField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
  initialLocales?: ProjectLocale[];
}

function isLocFilled(form: FormState, code: string): boolean {
  return !!(
    form.name_i18n[code] ||
    form.description_i18n[code] ||
    form.features_i18n[code]?.trim() ||
    form.limits_i18n[code]?.trim()
  );
}

export function PlanFormI18nFields({ form, errors, setField, initialLocales }: FieldProps) {
  const t = useTranslations("admin.planForm");
  const { data: locales = initialLocales ?? [] } = useProjectLocales(initialLocales);
  const [activeLocale, setActiveLocale] = useState<string>(() => locales[0]?.code ?? "");

  if (locales.length === 0) return null;

  const hasAnyTranslation = locales.some((l) => isLocFilled(form, l.code));

  function setI18nName(locale: string, value: string) {
    setField("name_i18n", { ...form.name_i18n, [locale]: value });
  }
  function setI18nDescription(locale: string, value: string) {
    setField("description_i18n", { ...form.description_i18n, [locale]: value });
  }
  function setI18nFeatures(locale: string, value: string) {
    setField("features_i18n", { ...form.features_i18n, [locale]: value });
  }
  function setI18nLimits(locale: string, value: string) {
    setField("limits_i18n", { ...form.limits_i18n, [locale]: value });
  }

  return (
    <div className="rounded-xl border border-border bg-muted/30">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
        <GlobeIcon className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="text-xs font-medium text-muted-foreground">{t("i18nTitle")}</span>
        {hasAnyTranslation && (
          <span className="ml-auto rounded-full bg-primary/10 px-1.5 py-0.5 text-xxs font-medium text-primary">
            {t("i18nActive")}
          </span>
        )}
      </div>

      {/* Locale tabs */}
      <div className="flex border-b border-border">
        {locales.map((loc) => (
          <button
            key={loc.code}
            type="button"
            onClick={() => setActiveLocale(loc.code)}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2 text-xs font-medium transition-colors",
              activeLocale === loc.code
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span className="uppercase">{loc.code}</span>
            {isLocFilled(form, loc.code) && (
              <span className="size-1.5 rounded-full bg-primary" />
            )}
          </button>
        ))}
      </div>

      {/* Fields for active locale */}
      <div className="space-y-3 p-3">
        {/* Name */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            {t("i18nName", { locale: activeLocale.toUpperCase() })}
          </label>
          <Input
            value={form.name_i18n[activeLocale] ?? ""}
            onChange={(e) => setI18nName(activeLocale, e.target.value)}
            placeholder={form.name || t("i18nNamePlaceholder")}
            className="h-8 text-sm"
          />
        </div>

        {/* Description */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            {t("i18nDescription", { locale: activeLocale.toUpperCase() })}
          </label>
          <Textarea
            value={form.description_i18n[activeLocale] ?? ""}
            onChange={(e) => setI18nDescription(activeLocale, e.target.value)}
            placeholder={form.description || t("i18nDescriptionPlaceholder")}
            rows={2}
            className="resize-none text-sm"
          />
        </div>

        {/* Features JSON */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            {t("i18nFeaturesJson", { locale: activeLocale.toUpperCase() })}
          </label>
          <Textarea
            key={`features-${activeLocale}`}
            value={form.features_i18n[activeLocale] ?? ""}
            onChange={(e) => setI18nFeatures(activeLocale, e.target.value)}
            placeholder={form.features}
            rows={3}
            className={cn(
              "resize-none font-mono text-xs",
              errors.features_i18n && "border-destructive"
            )}
            spellCheck={false}
          />
          {errors.features_i18n && (
            <p className="text-xs text-destructive">{errors.features_i18n}</p>
          )}
        </div>

        {/* Limits JSON */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            {t("i18nLimitsJson", { locale: activeLocale.toUpperCase() })}
          </label>
          <Textarea
            key={`limits-${activeLocale}`}
            value={form.limits_i18n[activeLocale] ?? ""}
            onChange={(e) => setI18nLimits(activeLocale, e.target.value)}
            placeholder={form.limits}
            rows={3}
            className={cn(
              "resize-none font-mono text-xs",
              errors.limits_i18n && "border-destructive"
            )}
            spellCheck={false}
          />
          {errors.limits_i18n && (
            <p className="text-xs text-destructive">{errors.limits_i18n}</p>
          )}
        </div>

        <p className="text-xxs text-muted-foreground">{t("i18nHint")}</p>
      </div>
    </div>
  );
}
