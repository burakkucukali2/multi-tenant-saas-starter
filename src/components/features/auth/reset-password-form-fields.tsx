"use client";

import {
  ConfirmPasswordFormField,
  NewPasswordFormField,
} from "@components/features/auth/password-form-field";
import type { ResetPasswordInput } from "@modules/auth/schema/auth-form.schema";
import { useTranslations } from "next-intl";
import type { FieldErrors, UseFormRegister, UseFormWatch } from "react-hook-form";

interface ResetPasswordFormFieldsProps {
  register: UseFormRegister<ResetPasswordInput>;
  watch: UseFormWatch<ResetPasswordInput>;
  errors: FieldErrors<ResetPasswordInput>;
}

export function ResetPasswordFormFields({
  register,
  watch,
  errors,
}: ResetPasswordFormFieldsProps) {
  const t = useTranslations("auth.resetPassword");
  const password = watch("password") ?? "";
  const confirmPassword = watch("confirmPassword") ?? "";

  return (
    <>
      <NewPasswordFormField
        id="reset-password"
        label={t("newPassword")}
        placeholder={t("newPasswordPlaceholder")}
        password={password}
        error={errors.password}
        registration={register("password")}
      />
      <ConfirmPasswordFormField
        id="reset-confirm"
        label={t("confirmPassword")}
        placeholder={t("confirmPasswordPlaceholder")}
        password={password}
        confirmPassword={confirmPassword}
        matchLabel={t("passwordMatch")}
        mismatchLabel={t("passwordMismatch")}
        error={errors.confirmPassword}
        registration={register("confirmPassword")}
      />
    </>
  );
}
