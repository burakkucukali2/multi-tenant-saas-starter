import type { ReactNode } from "react";

import { BillingShell } from "@components/features/billing/billing-shell";

export default function BillingLayout({ children }: { children: ReactNode }) {
  return <BillingShell>{children}</BillingShell>;
}
