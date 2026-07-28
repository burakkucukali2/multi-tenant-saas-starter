import { Button } from "@components/ui/button";
import { Loader2 } from "lucide-react";
import { cn } from "@lib/utils";
import { useTranslations } from "next-intl";

export interface FormActionsProps {
  loading?: boolean;
  loadingText?: string;
  submitText?: string;
  cancelText?: string;
  showCancel?: boolean;
  submitDisabled?: boolean;
  className?: string;
  submitClassName?: string;
  submitTestId?: string;
  onSubmit?: () => void;
  onCancel?: () => void;
}

export function FormActions({
  loading = false,
  loadingText,
  submitText = "Save",
  cancelText = "Cancel",
  showCancel = true,
  submitDisabled,
  className,
  submitClassName,
  submitTestId,
  onSubmit,
  onCancel,
}: FormActionsProps) {
  const t = useTranslations("common");
  const defaultLoadingText = loadingText ?? t("loading");
  return (
    <div className={cn("flex w-full justify-end gap-2", className)}>
      <Button
        type="button"
        onClick={onSubmit}
        disabled={loading || submitDisabled}
        className={submitClassName}
        data-testid={submitTestId}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <Loader2 className="size-4 animate-spin" />
            {defaultLoadingText}
          </span>
        ) : (
          submitText
        )}
      </Button>
      {showCancel && onCancel && (
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          {cancelText}
        </Button>
      )}
    </div>
  );
}
