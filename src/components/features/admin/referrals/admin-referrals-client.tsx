"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { ReferralInfluencerStats } from "@components/features/admin/referrals/referral-influencer-stats";
import { ReferralPromoStats } from "@components/features/admin/referrals/referral-promo-stats";
import { ReferralsTable } from "@components/features/admin/referrals/referrals-table/referrals-table";
import { Card, CardContent } from "@components/ui/card";
import {
  useAdminReferralInfluencerStats,
  useAdminReferralPromoStats,
  useAdminReferrals,
} from "@modules/admin/hooks/useAdmin";
import type {
  AdminReferralInfluencerStats as InfluencerStats,
  AdminReferralListResult,
  AdminReferralPromoStats as PromoStats,
} from "@modules/admin/types";

interface AdminReferralsClientProps {
  initialReferrals: AdminReferralListResult;
  initialPromoStats: PromoStats[];
  initialInfluencerStats: InfluencerStats[];
}

export function AdminReferralsClient({
  initialReferrals,
  initialPromoStats,
  initialInfluencerStats,
}: AdminReferralsClientProps) {
  const t = useTranslations("admin.referrals");
  const [statusFilter, setStatusFilter] = useState("");

  const statusOptions = [
    { label: t("statusOptions.all"), value: "" },
    { label: t("statusOptions.pending"), value: "pending" },
    { label: t("statusOptions.converted"), value: "converted" },
    { label: t("statusOptions.rewarded"), value: "rewarded" },
  ];

  const { data: referralData = initialReferrals } = useAdminReferrals({
    status: statusFilter || undefined,
    initialData: statusFilter ? undefined : initialReferrals,
  });

  const { data: promoStats = initialPromoStats } = useAdminReferralPromoStats(initialPromoStats);
  const { data: influencerStats = initialInfluencerStats } =
    useAdminReferralInfluencerStats(initialInfluencerStats);

  return (
    <>
      <div className="mb-4 flex items-end justify-between">
        <p className="text-sm text-muted-foreground">
          {referralData.total === 1
            ? t("totalCount", { count: referralData.total })
            : t("totalCountPlural", { count: referralData.total })}
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ReferralPromoStats stats={promoStats} />
        <ReferralInfluencerStats stats={influencerStats} />
      </div>

      <div className="mb-4 flex items-center gap-2">
        {statusOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setStatusFilter(opt.value)}
            className={[
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              statusFilter === opt.value
                ? "border-foreground bg-foreground text-background"
                : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
            ].join(" ")}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden p-0">
        <CardContent className="p-0">
          <ReferralsTable referrals={referralData.referrals} />
        </CardContent>
      </Card>
    </>
  );
}
