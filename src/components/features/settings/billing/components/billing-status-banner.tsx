import { CheckCircleIcon, LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface BillingStatusBannerProps {
  checkoutSuccess: boolean;
  upgradeActivated: boolean;
  isPolling: boolean;
  pollingTimedOut: boolean;
  hasActiveSubscription: boolean;
}

export function BillingStatusBanner({
  checkoutSuccess,
  upgradeActivated,
  isPolling,
  pollingTimedOut,
  hasActiveSubscription,
}: BillingStatusBannerProps) {
  const t = useTranslations("settings.billing");

  const showSuccess = (checkoutSuccess && hasActiveSubscription) || upgradeActivated;

  return (
    <>
      {showSuccess && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
          <CheckCircleIcon className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="text-sm font-medium text-emerald-900 dark:text-emerald-100">
              {t("subscriptionActivated")}
            </p>
            <p className="text-sm text-emerald-700 dark:text-emerald-400">
              {t("subscriptionActivatedDescription")}
            </p>
          </div>
        </div>
      )}

      {isPolling && (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-4">
          <LoaderCircleIcon className="size-5 shrink-0 animate-spin text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">{t("activating")}</p>
            <p className="text-sm text-muted-foreground">{t("activatingDescription")}</p>
          </div>
        </div>
      )}

      {pollingTimedOut && !hasActiveSubscription && (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-4">
          <div>
            <p className="text-sm font-medium">{t("takingLonger")}</p>
            <p className="text-sm text-muted-foreground">{t("takingLongerDescription")}</p>
          </div>
        </div>
      )}
    </>
  );
}
