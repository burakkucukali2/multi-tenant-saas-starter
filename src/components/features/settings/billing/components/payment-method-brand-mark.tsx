import { cn } from "@lib/utils";

import { getPaymentMethodBrandMark } from "./payment-method-format";

interface PaymentMethodBrandMarkProps {
  brand: string;
  className?: string;
}

export function PaymentMethodBrandMark({ brand, className }: PaymentMethodBrandMarkProps) {
  return (
    <div
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted/80 ring-1 ring-foreground/10",
        className
      )}
    >
      <span className="text-[11px] font-semibold tracking-tight text-foreground">
        {getPaymentMethodBrandMark(brand)}
      </span>
    </div>
  );
}
