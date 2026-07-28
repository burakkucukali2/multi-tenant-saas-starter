"use client";

import { useState } from "react";

import { Link } from "@/i18n/navigation";
import { FormActions } from "@components/ui/form-actions";
import { FormField, FormLabel } from "@components/ui/form-section";
import { Input } from "@components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  buildForgotPasswordSchema,
  type ForgotPasswordInput,
} from "@modules/auth/schema/auth-form.schema";
import { CheckCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

export function ForgotPasswordForm() {
  const t = useTranslations("auth.forgotPassword");
  const tLogin = useTranslations("auth.login");
  const [sentEmail, setSentEmail] = useState<string | null>(null);

  const schema = buildForgotPasswordSchema({
    emailRequired: tLogin("validation.emailRequired"),
    emailInvalid: tLogin("validation.emailInvalid"),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: ForgotPasswordInput) => {
    await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: data.email }),
    });
    setSentEmail(data.email);
  };

  if (sentEmail) {
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
          <CheckCircleIcon className="size-6 text-primary" />
        </div>
        <div>
          <p className="font-semibold">{t("successTitle")}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("successDescription", { email: sentEmail })}
          </p>
        </div>
        <Link
          href="/login"
          className="mt-2 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          {t("backToLogin")}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField>
        <FormLabel htmlFor="forgot-email">{t("email")}</FormLabel>
        <Input
          id="forgot-email"
          type="email"
          placeholder={t("emailPlaceholder")}
          autoComplete="email"
          aria-invalid={!!errors.email || undefined}
          aria-describedby={errors.email ? "forgot-email-error" : undefined}
          {...register("email")}
        />
        {errors.email && (
          <p id="forgot-email-error" className="text-xs text-destructive" role="alert">
            {errors.email.message}
          </p>
        )}
      </FormField>

      <FormActions
        loading={isSubmitting}
        onSubmit={handleSubmit(onSubmit)}
        submitText={t("submit")}
        loadingText={t("submitting")}
        showCancel={false}
        submitClassName="w-full"
      />

      <p className="text-center text-sm text-muted-foreground">
        <Link
          href="/login"
          className="underline underline-offset-4 hover:text-foreground"
        >
          {t("backToLogin")}
        </Link>
      </p>
    </form>
  );
}
