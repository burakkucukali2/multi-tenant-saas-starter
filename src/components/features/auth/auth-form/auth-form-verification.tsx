import { CheckCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface AuthFormVerificationProps {
  email: string;
}

export function AuthFormVerification({ email }: AuthFormVerificationProps) {
  const tSignup = useTranslations("auth.signup");

  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
        <CheckCircleIcon className="size-6 text-primary" />
      </div>
      <div>
        <p className="font-semibold">{tSignup("checkEmail")}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {tSignup("checkEmailDescription", { email })}
        </p>
      </div>
    </div>
  );
}
