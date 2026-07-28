"use client";

import { AuthFormFields } from "@components/features/auth/auth-form/auth-form-fields";
import { usePlatformInviteAuthForm } from "@components/features/admin/platform-admins/accept-platform-invite/use-platform-invite-auth-form";
import { FormActions } from "@components/ui/form-actions";
import { useTranslations } from "next-intl";

interface PlatformInviteCredentialsFormProps {
  token: string;
  lockedEmail: string;
  onNavigating: () => void;
}

export function PlatformInviteCredentialsForm({
  token,
  lockedEmail,
  onNavigating,
}: PlatformInviteCredentialsFormProps) {
  const tSignup = useTranslations("auth.signup");
  const { form, onSubmit } = usePlatformInviteAuthForm(token, lockedEmail, onNavigating);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = form;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <AuthFormFields
        mode="signup"
        register={register}
        watch={watch}
        errors={errors}
        lockedEmail={lockedEmail}
      />
      <FormActions
        loading={isSubmitting}
        onSubmit={handleSubmit(onSubmit)}
        submitText={tSignup("createAccount")}
        loadingText={tSignup("creatingAccount")}
        showCancel={false}
        submitClassName="w-full"
      />
    </form>
  );
}
