"use client";

import { useEffect, useState } from "react";

import { useRouter } from "@/i18n/navigation";
import { FormActions } from "@components/ui/form-actions";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  type ResetPasswordInput,
  buildResetPasswordSchema,
} from "@modules/auth/schema/auth-form.schema";
import { CheckCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

import { toast } from "@lib/toast";

import { ResetPasswordFormFields } from "./reset-password-form-fields";

interface ResetPasswordFormProps {
  initialToken: string;
}

export function ResetPasswordForm({ initialToken }: ResetPasswordFormProps) {
  const t = useTranslations("auth.resetPassword");
  const router = useRouter();
  const [token, setToken] = useState(initialToken);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setToken(initialToken);
    window.history.replaceState(null, "", window.location.pathname);
  }, [initialToken]);

  const schema = buildResetPasswordSchema({
    passwordRequired: t("validation.passwordRequired"),
    passwordMin: t("validation.passwordMin"),
    passwordUppercase: t("validation.passwordUppercase"),
    passwordNumber: t("validation.passwordNumber"),
    confirmPasswordRequired: t("validation.confirmPasswordRequired"),
    confirmPasswordMatch: t("validation.confirmPasswordMatch"),
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting, isValid },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(schema),
    mode: "onChange",
  });

  const onSubmit = async (values: ResetPasswordInput) => {
    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        password: values.password,
        confirmPassword: values.confirmPassword,
      }),
    });

    const payload = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
    };

    if (!response.ok || !payload.ok) {
      if (payload.error === "password_reused") {
        toast.error(t("validation.passwordReused"));
        return;
      }
      toast.error(t("updateFailed"));
      return;
    }

    setDone(true);
    setTimeout(() => router.push("/login"), 2000);
  };

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
          <CheckCircleIcon className="size-6 text-primary" />
        </div>
        <div>
          <p className="font-semibold">{t("successTitle")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("successDescription")}</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <ResetPasswordFormFields register={register} watch={watch} errors={errors} />
      <FormActions
        loading={isSubmitting}
        onSubmit={handleSubmit(onSubmit)}
        submitText={t("updatePassword")}
        loadingText={t("updating")}
        showCancel={false}
        submitDisabled={!isValid}
        submitClassName="w-full"
      />
    </form>
  );
}
