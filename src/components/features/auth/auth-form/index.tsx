"use client";

import { useState } from "react";

import { useRouter } from "@/i18n/navigation";
import { AuthFormFields } from "@components/features/auth/auth-form/auth-form-fields";
import { AuthFormVerification } from "@components/features/auth/auth-form/auth-form-verification";
import { type AuthFormProps } from "@components/features/auth/auth-form/types";
import { OtpLoginStep } from "@components/features/auth/otp-login-step";
import { FormActions } from "@components/ui/form-actions";
import { zodResolver } from "@hookform/resolvers/zod";
import { mapSigninError } from "@lib/auth/map-auth-error";
import { toast } from "@lib/toast";
import { signUpWithEmailAction, resolveAuthenticatedSignInRedirectAction } from "@modules/auth/auth.actions";
import { signInWithEmail } from "@modules/auth/auth.client";
import { initiateLoginAction } from "@modules/otp/otp.actions";
import {
  buildSigninSchema,
  buildSignupSchema,
  type AuthFormInput,
  type SigninInput,
  type SignupInput,
} from "@modules/auth/schema/auth-form.schema";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  type FieldErrors,
  useForm,
  type UseFormRegister,
  type UseFormWatch,
} from "react-hook-form";

type PendingCredentials = { email: string; password: string };

export function AuthForm({ mode, onNavigating, onDismissConfirmationNotice }: AuthFormProps) {
  const tLogin = useTranslations("auth.login");
  const tSignup = useTranslations("auth.signup");
  const router = useRouter();
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);
  const [pendingCredentials, setPendingCredentials] = useState<PendingCredentials | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const isLogin = mode === "login";

  const schema = isLogin
    ? buildSigninSchema({
        emailRequired: tLogin("validation.emailRequired"),
        emailInvalid: tLogin("validation.emailInvalid"),
        passwordRequired: tLogin("validation.passwordRequired"),
      })
    : buildSignupSchema({
        emailRequired: tSignup("validation.emailRequired"),
        emailInvalid: tSignup("validation.emailInvalid"),
        passwordRequired: tSignup("validation.passwordRequired"),
        passwordMin: tSignup("validation.passwordMin"),
        passwordUppercase: tSignup("validation.passwordUppercase"),
        passwordNumber: tSignup("validation.passwordNumber"),
        confirmPasswordRequired: tSignup("validation.confirmPasswordRequired"),
        confirmPasswordMatch: tSignup("validation.confirmPasswordMatch"),
      });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormInput>({
    resolver: zodResolver(schema),
  });

  const navigateTo = async (redirectTo: string) => {
    setIsRedirecting(true);
    onNavigating?.();
    window.location.assign(redirectTo);
  };

  const onSubmit = async (data: AuthFormInput) => {
    if (isLogin) {
      onDismissConfirmationNotice?.();

      const preflightResult = await initiateLoginAction(data.email);

      if ("error" in preflightResult) {
        if (preflightResult.error === "too_many_requests") {
          toast.error(tLogin("errors.tooManyRequests"));
        } else {
          toast.error(tLogin("errors.unexpected"));
        }
        return;
      }

      if (preflightResult.requires2fa) {
        setPendingCredentials({ email: data.email, password: data.password });
        return;
      }

      const signInResult = await signInWithEmail(data.email, data.password);
      if (signInResult.status === "error") {
        const code = mapSigninError(signInResult.code, signInResult.message);
        toast.error(tLogin(`errors.${code}`));
        return;
      }

      router.refresh();

      const result = await resolveAuthenticatedSignInRedirectAction(data.email);
      if (result.status === "error") {
        const code = mapSigninError(result.code, result.message);
        toast.error(tLogin(`errors.${code}`));
        return;
      }

      navigateTo(result.redirect);
    } else {
      const result = await signUpWithEmailAction(data.email, data.password);
      if (result.status === "error") {
        const code =
          result.code === "weak_password"
            ? "weakPassword"
            : result.code === "email_exists"
              ? "emailAlreadyExists"
              : "unexpected";
        toast.error(tSignup(`errors.${code}`));
        return;
      }
      setVerificationEmail(data.email);
    }
  };

  const handleOtpSuccess = (redirectTo: string) => {
    setPendingCredentials(null);
    navigateTo(redirectTo);
  };

  const handleOtpBack = () => {
    setPendingCredentials(null);
  };

  if (!isLogin && verificationEmail) {
    return <AuthFormVerification email={verificationEmail} />;
  }

  if (isRedirecting) {
    return (
      <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        {tLogin("redirecting")}
      </div>
    );
  }

  const showOtpStep = isLogin && pendingCredentials !== null;

  return (
    <div className="relative overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        {!showOtpStep ? (
          <motion.div
            key="credentials"
            initial={{ x: 0, opacity: 1 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
          >
            <form key={mode} onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              {isLogin ? (
                <AuthFormFields
                  mode="login"
                  register={register as UseFormRegister<SigninInput>}
                  errors={errors as FieldErrors<SigninInput>}
                />
              ) : (
                <AuthFormFields
                  mode="signup"
                  register={register as UseFormRegister<SignupInput>}
                  watch={watch as UseFormWatch<SignupInput>}
                  errors={errors as FieldErrors<SignupInput>}
                />
              )}

              <FormActions
                loading={isSubmitting}
                onSubmit={handleSubmit(onSubmit)}
                submitText={isLogin ? tLogin("signIn") : tSignup("createAccount")}
                loadingText={isLogin ? tLogin("signingIn") : tSignup("creatingAccount")}
                showCancel={false}
                submitClassName="w-full"
                submitTestId="e2e-auth-submit"
              />
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="otp"
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
          >
            <OtpLoginStep
              credentials={pendingCredentials!}
              onSuccess={handleOtpSuccess}
              onBack={handleOtpBack}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
