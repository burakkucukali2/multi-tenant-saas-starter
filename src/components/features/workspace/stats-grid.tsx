"use client";

import { useTranslations } from "next-intl";
import { StatCard } from "./stat-card";

export function StatsGrid() {
  const t = useTranslations("dashboard.stats");

  const STATS = [
    { label: t("totalProjects"), value: "0", description: t("noProjects") },
    { label: t("teamMembers"), value: "1", description: t("justYou") },
    { label: t("activity"), value: "—", description: t("noActivity") },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-5">
      {STATS.map(stat => (
        <StatCard key={stat.label} {...stat} />
      ))}
    </div>
  );
}
