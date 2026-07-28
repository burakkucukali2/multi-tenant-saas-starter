"use client";

import { navigateAfterServerAuth } from "@lib/auth/navigate-after-server-auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@lib/toast";
import { signUpWithEmailAction } from "@modules/auth/auth.actions";
import { getPlatformAdminErrorMessage } from "@modules/platform-admins/platform-admin-errors";
import {
  buildSignupSchema,
  type SignupInput,
} from "@modules/auth/schema/auth-form.schema";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

export function usePlatformInviteAuthForm(
  token: string,
  lockedEmail: string,
  onNavigating: () => void
) {
  const tSignup = useTranslations("auth.signup");
  const tInvite = useTranslations("invite.platformAuth");
  const tInviteErrors = useTranslations("invite.errors");

  const schema = buildSignupSchema({
    emailRequired: tSignup("validation.emailRequired"),
    emailInvalid: tSignup("validation.emailInvalid"),
    passwordRequired: tSignup("validation.passwordRequired"),
    passwordMin: tSignup("validation.passwordMin"),
    passwordUppercase: tSignup("validation.passwordUppercase"),
    passwordNumber: tSignup("validation.passwordNumber"),
    confirmPasswordRequired: tSignup("validation.confirmPasswordRequired"),
    confirmPasswordMatch: tSignup("validation.confirmPasswordMatch"),
  });

  const form = useForm<SignupInput>({
    resolver: zodResolver(schema),
    defaultValues: { email: lockedEmail },
  });

  const onSubmit = async (data: SignupInput) => {
    if (data.email.trim().toLowerCase() !== lockedEmail.toLowerCase()) {
      toast.error(tInvite("errors.emailMismatch"));
      return;
    }

    const result = await signUpWithEmailAction(data.email, data.password, token);
    if (result.status === "ok") {
      onNavigating();
      navigateAfterServerAuth(result.redirect);
      return;
    }

    if (result.status === "error") {
      if (
        result.code === "email_mismatch" ||
        result.code === "invite_invalid" ||
        result.code === "invite_expired"
      ) {
        toast.error(
          result.code === "invite_expired"
            ? tInviteErrors("INVITE_EXPIRED")
            : getPlatformAdminErrorMessage(tInviteErrors, result, tInvite("errors.inviteInvalid"))
        );
        return;
      }
      const code =
        result.code === "weak_password"
          ? "weakPassword"
          : result.code === "email_exists"
            ? "emailAlreadyExists"
            : "unexpected";
      toast.error(tSignup(`errors.${code}`));
    }
  };

  return { form, onSubmit };
}
