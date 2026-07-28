export type TableColumnConfig = {
  label: string;
  className?: string;
};

export const REFERRAL_LIST_TABLE_COLUMNS: TableColumnConfig[] = [
  { label: "Promo Code" },
  { label: "Referrer" },
  { label: "Referred Workspace" },
  { label: "Status" },
  { label: "Subscription" },
  { label: "Created", className: "text-right" },
];

export const REFERRAL_INFLUENCER_STATS_COLUMNS = [
  { key: "referrer", className: "" },
  { key: "workspace", className: "" },
  { key: "referrals", className: "text-right" },
  { key: "converted", className: "text-right" },
  { key: "revenue", className: "text-right" },
] as const;

export const REFERRAL_PROMO_STATS_COLUMN_KEYS = [
  "code",
  "referrals",
  "converted",
  "rate",
  "revenue",
] as const;

export type ReferralPromoStatsColumnKey = (typeof REFERRAL_PROMO_STATS_COLUMN_KEYS)[number];

export const REFERRAL_PROMO_STATS_COLUMN_CLASS: Record<ReferralPromoStatsColumnKey, string> = {
  code: "",
  referrals: "text-right",
  converted: "text-right",
  rate: "text-right",
  revenue: "text-right",
};
