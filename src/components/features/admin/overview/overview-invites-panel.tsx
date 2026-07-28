"use client";

import { analyticsPanelClass } from "@design-system/patterns/analytics";
import {
  chartHeaderDescriptionClass,
  chartHeaderTitleClass,
} from "@design-system/patterns/chart";
import { formatMetricValue } from "@components/analytics";
import { Link } from "@/i18n/navigation";
import { cn } from "@lib/utils";
import { Mail, Send, UserCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import type { AdminOverviewInviteStats } from "./types";

type OverviewInvitesPanelProps = {
  stats: AdminOverviewInviteStats;
  className?: string;
};

type InviteStatProps = {
  label: string;
  value: number;
  hint: string;
  icon: typeof Mail;
};

function InviteStatBlock({ label, value, hint, icon: Icon }: InviteStatProps) {
  const locale = useLocale();
  return (
    <div className="rounded-lg border border-border/40 bg-muted/15 p-4 ring-1 ring-inset ring-border/25">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground/80">
            {label}
          </p>
          <p className="text-2xl font-semibold tabular-nums tracking-tight text-foreground">
            {formatMetricValue(value, "compact", locale)}
          </p>
          <p className="text-xs text-muted-foreground">{hint}</p>
        </div>
        <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </div>
    </div>
  );
}

export function OverviewInvitesPanel({ stats, className }: OverviewInvitesPanelProps) {
  const t = useTranslations("admin.overviewAnalytics.invites");

  return (
    <section className={cn(analyticsPanelClass, "flex flex-col gap-5", className)}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <h3 className={chartHeaderTitleClass}>{t("title")}</h3>
          <p className={chartHeaderDescriptionClass}>{t("description")}</p>
        </div>
        <Link
          href="/admin/workspaces"
          className="text-xs font-medium text-primary underline-offset-4 hover:underline"
        >
          {t("manageWorkspaces")}
        </Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <InviteStatBlock
          label={t("pending")}
          value={stats.pending}
          hint={t("pendingHint")}
          icon={Mail}
        />
        <InviteStatBlock
          label={t("sent")}
          value={stats.sent}
          hint={t("sentHint")}
          icon={Send}
        />
        <InviteStatBlock
          label={t("completed")}
          value={stats.completed}
          hint={t("completedHint")}
          icon={UserCheck}
        />
      </div>
    </section>
  );
}
