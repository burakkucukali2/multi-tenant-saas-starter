import { AlertCircleIcon, CheckCircle2Icon, Loader2Icon, XCircleIcon } from "lucide-react";

export type IconVariant = "loading" | "success" | "error" | "warning";

type IconConfig = {
  containerClass: string;
  icon: React.ReactNode;
};

export const ICON_VARIANT_CONFIG: Record<IconVariant, IconConfig> = {
  loading: {
    containerClass: "bg-muted",
    icon: <Loader2Icon className="size-6 animate-spin text-muted-foreground" />,
  },
  success: {
    containerClass: "bg-green-100 dark:bg-green-900/30",
    icon: <CheckCircle2Icon className="size-6 text-green-600 dark:text-green-400" />,
  },
  error: {
    containerClass: "bg-destructive/10",
    icon: <XCircleIcon className="size-6 text-destructive" />,
  },
  warning: {
    containerClass: "bg-yellow-100 dark:bg-yellow-900/30",
    icon: <AlertCircleIcon className="size-6 text-yellow-600 dark:text-yellow-400" />,
  },
};
