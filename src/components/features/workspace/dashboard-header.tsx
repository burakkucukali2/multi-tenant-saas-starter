"use client";

import {
  dashboardHeaderClass,
  dashboardHeaderSubtitleClass,
  dashboardHeaderTitleClass,
} from "@design-system/layouts/dashboard";
import { useTranslations } from "next-intl";

export function DashboardHeader() {
  const t = useTranslations("dashboard");

  return (
    <header className={dashboardHeaderClass}>
      <div>
        <h1 className={dashboardHeaderTitleClass}>{t("title")}</h1>
        <p className={dashboardHeaderSubtitleClass}>{t("subtitle")}</p>
      </div>
    </header>
  );
}
