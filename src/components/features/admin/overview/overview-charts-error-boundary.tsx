"use client";

import { ChartEmptyState } from "@components/analytics";
import { Component, type ReactNode } from "react";
import { useTranslations } from "next-intl";

type OverviewChartsErrorBoundaryProps = {
  children: ReactNode;
};

type OverviewChartsErrorBoundaryState = {
  hasError: boolean;
};

function OverviewChartsErrorFallback() {
  const t = useTranslations("admin.overviewAnalytics");
  return (
    <div className="rounded-lg border border-border/40 p-6">
      <ChartEmptyState title={t("noData")} />
    </div>
  );
}

export class OverviewChartsErrorBoundary extends Component<
  OverviewChartsErrorBoundaryProps,
  OverviewChartsErrorBoundaryState
> {
  state: OverviewChartsErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): OverviewChartsErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <OverviewChartsErrorFallback />;
    }
    return this.props.children;
  }
}
