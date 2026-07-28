import { Card, CardContent } from "@components/ui/card";
import {
  aiInsightPanelClass,
  aiSuggestionChipClass,
  dashboardContentClass,
  dashboardHeaderClass,
  dashboardHeaderSubtitleClass,
  dashboardHeaderTitleClass,
  dashboardKpiGridClass,
  kpiCardClass,
  kpiLabelClass,
  kpiTrendPositiveClass,
  kpiValueClass,
} from "@design-system/index";
import { cn } from "@lib/utils";
import { TrendingUp } from "lucide-react";

export type DashboardExampleLabels = {
  title: string;
  subtitle: string;
  kpiLabel: string;
  kpiValue: string;
  kpiTrend: string;
  insightTitle: string;
  insightBody: string;
  suggestion: string;
};

type DashboardExampleProps = {
  labels: DashboardExampleLabels;
  className?: string;
};

export function DashboardExample({ labels, className }: DashboardExampleProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      <header className={dashboardHeaderClass}>
        <div>
          <h1 className={dashboardHeaderTitleClass}>{labels.title}</h1>
          <p className={dashboardHeaderSubtitleClass}>{labels.subtitle}</p>
        </div>
      </header>
      <div className={dashboardContentClass}>
        <div className={dashboardKpiGridClass}>
          <div className={kpiCardClass}>
            <p className={kpiLabelClass}>{labels.kpiLabel}</p>
            <p className={kpiValueClass}>{labels.kpiValue}</p>
            <p className={cn("mt-1 flex items-center gap-1 text-xs font-medium", kpiTrendPositiveClass)}>
              <TrendingUp className="size-3.5" aria-hidden />
              {labels.kpiTrend}
            </p>
          </div>
        </div>
        <div className={aiInsightPanelClass}>
          <p className="text-sm font-semibold tracking-tight">{labels.insightTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{labels.insightBody}</p>
          <div className="mt-3">
            <span className={aiSuggestionChipClass}>{labels.suggestion}</span>
          </div>
        </div>
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">{labels.insightBody}</CardContent>
        </Card>
      </div>
    </div>
  );
}
