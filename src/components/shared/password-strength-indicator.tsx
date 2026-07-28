"use client";

import type { PasswordStrengthLevel } from "@lib/password-strength";
import { cn } from "@lib/utils";
import { useTranslations } from "next-intl";

interface PasswordStrengthIndicatorProps {
  level: PasswordStrengthLevel;
}

const LEVEL_ORDER: PasswordStrengthLevel[] = ["weak", "fair", "good", "strong"];

export function PasswordStrengthIndicator({ level }: PasswordStrengthIndicatorProps) {
  const t = useTranslations("auth.resetPassword.strength");
  const activeIndex = LEVEL_ORDER.indexOf(level);

  return (
    <div className="space-y-2" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">{t("label")}</span>
        <span className="text-xs font-medium text-foreground">{t(level)}</span>
      </div>
      <div className="grid grid-cols-4 gap-1">
        {LEVEL_ORDER.map((step, index) => (
          <div
            key={step}
            className={cn(
              "h-1.5 rounded-full bg-muted transition-colors",
              index <= activeIndex && "bg-primary"
            )}
          />
        ))}
      </div>
    </div>
  );
}
