export type TableColumnConfig = {
  label: string;
  className?: string;
};

export const PROMO_CODE_TABLE_COLUMNS: TableColumnConfig[] = [
  { label: "Code" },
  { label: "Discount" },
  { label: "Redemptions" },
  { label: "Expires" },
  { label: "Status" },
  { label: "Referral Owner" },
  { label: "Stripe Coupon" },
  { label: "Actions", className: "w-28 text-right" },
];
