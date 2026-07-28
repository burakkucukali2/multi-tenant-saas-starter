import type { DiscountResult, FeatureItem, PriceResult } from "./builders/pricing-display";

export type PlanCardCtaViewModel = {
  label: string;
  disabled?: boolean;
  onClick?: () => void | Promise<void>;
  loading?: boolean;
  variant?: "default" | "outline" | "ghost";
  disabledTitle?: string;
};

export type PlanCardViewModel = {
  id: string;
  name: string;
  description?: string;
  features: FeatureItem[];
  price: PriceResult;
  discount: DiscountResult;
  isHighlighted?: boolean;
  isCurrent?: boolean;
  cta: PlanCardCtaViewModel;
};

export type { DiscountResult, FeatureItem, PriceResult };
