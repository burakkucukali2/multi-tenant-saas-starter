import { cn } from "@lib/utils";
import { AlertCircleIcon, CheckCircleIcon } from "lucide-react";

type AuthNoticeProps = {
  type: "success" | "error";
  message: string;
};

export function AuthNotice({ type, message }: AuthNoticeProps) {
  const isSuccess = type === "success";

  return (
    <div
      role="alert"
      className={cn(
        "flex items-center gap-3 rounded-xl border p-4",
        isSuccess
          ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30"
          : "border-destructive/30 bg-destructive/10"
      )}
    >
      {isSuccess ? (
        <CheckCircleIcon className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <AlertCircleIcon className="size-5 shrink-0 text-destructive" />
      )}
      <p
        className={cn(
          "text-sm",
          isSuccess
            ? "text-emerald-900 dark:text-emerald-100"
            : "text-destructive"
        )}
      >
        {message}
      </p>
    </div>
  );
}
