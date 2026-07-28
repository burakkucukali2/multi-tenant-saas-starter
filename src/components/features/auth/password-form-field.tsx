"use client";

import { FormField, FormLabel } from "@components/ui/form-section";
import { PasswordInput } from "@components/ui/password-input";
import { PasswordStrengthIndicator } from "@components/shared/password-strength-indicator";
import { evaluatePasswordStrength } from "@lib/password-strength";
import { cn } from "@lib/utils";
import { CheckIcon, XIcon } from "lucide-react";
import type { UseFormRegisterReturn } from "react-hook-form";

interface NewPasswordFormFieldProps {
  id: string;
  label: string;
  placeholder: string;
  password: string;
  error?: { message?: string };
  registration: UseFormRegisterReturn;
  autoComplete?: string;
}

export function NewPasswordFormField({
  id,
  label,
  placeholder,
  password,
  error,
  registration,
  autoComplete = "new-password",
}: NewPasswordFormFieldProps) {
  const strength = evaluatePasswordStrength(password);
  const errorId = `${id}-error`;
  const strengthId = `${id}-strength`;

  return (
    <FormField>
      <FormLabel htmlFor={id}>{label}</FormLabel>
      <PasswordInput
        id={id}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? errorId : strengthId}
        {...registration}
      />
      {password.length > 0 && (
        <div id={strengthId}>
          <PasswordStrengthIndicator level={strength.level} />
        </div>
      )}
      {error && (
        <p id={errorId} className="text-xs text-destructive" role="alert">
          {error.message}
        </p>
      )}
    </FormField>
  );
}

interface ConfirmPasswordFormFieldProps {
  id: string;
  label: string;
  placeholder: string;
  password: string;
  confirmPassword: string;
  matchLabel: string;
  mismatchLabel: string;
  error?: { message?: string };
  registration: UseFormRegisterReturn;
  autoComplete?: string;
}

export function ConfirmPasswordFormField({
  id,
  label,
  placeholder,
  password,
  confirmPassword,
  matchLabel,
  mismatchLabel,
  error,
  registration,
  autoComplete = "new-password",
}: ConfirmPasswordFormFieldProps) {
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const matchId = `${id}-match`;

  return (
    <FormField>
      <FormLabel htmlFor={id}>{label}</FormLabel>
      <PasswordInput
        id={id}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={!!error || undefined}
        aria-describedby={matchId}
        {...registration}
      />
      {confirmPassword.length > 0 && (
        <p
          id={matchId}
          className={cn(
            "flex items-center gap-1 text-xs",
            passwordsMatch ? "text-primary" : "text-muted-foreground"
          )}
        >
          {passwordsMatch ? <CheckIcon className="size-3" /> : <XIcon className="size-3" />}
          {passwordsMatch ? matchLabel : mismatchLabel}
        </p>
      )}
      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error.message}
        </p>
      )}
    </FormField>
  );
}
