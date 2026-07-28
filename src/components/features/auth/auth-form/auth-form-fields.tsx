"use client";

import { Link } from "@/i18n/navigation";
import {
  ConfirmPasswordFormField,
  NewPasswordFormField,
} from "@components/features/auth/password-form-field";
import { FormField, FormLabel } from "@components/ui/form-section";
import { Input } from "@components/ui/input";
import { PasswordInput } from "@components/ui/password-input";
import { type SigninInput, type SignupInput } from "@modules/auth/schema/auth-form.schema";
import { useTranslations } from "next-intl";
import { type FieldErrors, type UseFormRegister, type UseFormWatch } from "react-hook-form";

type EmailPasswordInput = Pick<SignupInput, "email" | "password">;

export type AuthFormFieldsProps =
  | {
      mode: "login";
      register: UseFormRegister<SigninInput>;
      errors: FieldErrors<SigninInput>;
      lockedEmail?: string;
    }
  | {
      mode: "signup";
      register: UseFormRegister<SignupInput>;
      watch: UseFormWatch<SignupInput>;
      errors: FieldErrors<SignupInput>;
      lockedEmail?: string;
    };

type AnyErrors = { password?: { message?: string }; confirmPassword?: { message?: string } };

export function AuthFormFields(props: AuthFormFieldsProps) {
  const { mode, lockedEmail } = props;
  const register = props.register as UseFormRegister<EmailPasswordInput>;
  const errors = props.errors;
  const tLogin = useTranslations("auth.login");
  const tSignup = useTranslations("auth.signup");

  const isLogin = mode === "login";
  const e = errors as AnyErrors;

  return (
    <>
      <FormField>
        <FormLabel htmlFor="auth-email">
          {isLogin ? tLogin("email") : tSignup("email")}
        </FormLabel>
        <Input
          id="auth-email"
          data-testid="e2e-auth-email"
          type="email"
          placeholder={isLogin ? tLogin("emailPlaceholder") : tSignup("emailPlaceholder")}
          autoComplete="email"
          disabled={!!lockedEmail}
          readOnly={!!lockedEmail}
          aria-invalid={!!errors.email || undefined}
          aria-describedby={errors.email ? "auth-email-error" : undefined}
          {...register("email")}
        />
        {errors.email && (
          <p id="auth-email-error" className="text-xs text-destructive" role="alert">
            {errors.email.message}
          </p>
        )}
      </FormField>

      {isLogin ? (
        <FormField>
          <FormLabel htmlFor="auth-password">{tLogin("password")}</FormLabel>
          <PasswordInput
            id="auth-password"
            data-testid="e2e-auth-password"
            placeholder={tLogin("passwordPlaceholder")}
            autoComplete="current-password"
            aria-invalid={!!e.password || undefined}
            aria-describedby={e.password ? "auth-password-error" : undefined}
            {...register("password")}
          />
          {e.password && (
            <p id="auth-password-error" className="text-xs text-destructive" role="alert">
              {e.password.message}
            </p>
          )}
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              {tLogin("forgotPassword")}
            </Link>
          </div>
        </FormField>
      ) : (
        <>
          <NewPasswordFormField
            id="auth-password"
            label={tSignup("password")}
            placeholder={tSignup("passwordPlaceholder")}
            password={props.watch("password") ?? ""}
            error={e.password}
            registration={props.register("password")}
          />
          <ConfirmPasswordFormField
            id="auth-confirm-password"
            label={tSignup("confirmPassword")}
            placeholder={tSignup("confirmPasswordPlaceholder")}
            password={props.watch("password") ?? ""}
            confirmPassword={props.watch("confirmPassword") ?? ""}
            matchLabel={tSignup("passwordMatch")}
            mismatchLabel={tSignup("passwordMismatch")}
            error={e.confirmPassword}
            registration={props.register("confirmPassword")}
          />
        </>
      )}
    </>
  );
}
