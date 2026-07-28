import { ActivityIcon, FileTextIcon, ReceiptIcon, WalletIcon } from "lucide-react";

export type BillingNavKey = "subscription" | "payment-methods" | "invoices" | "usage";

export type BillingNavItem = {
  key: BillingNavKey;
  labelKey: string;
  icon: typeof ReceiptIcon;
  segment: string;
};

export const BILLING_NAV_ITEMS: BillingNavItem[] = [
  { key: "subscription", labelKey: "subscription", icon: ReceiptIcon, segment: "subscription" },
  { key: "payment-methods", labelKey: "paymentMethods", icon: WalletIcon, segment: "payment-methods" },
  { key: "invoices", labelKey: "invoices", icon: FileTextIcon, segment: "invoices" },
  { key: "usage", labelKey: "usage", icon: ActivityIcon, segment: "usage" },
];
