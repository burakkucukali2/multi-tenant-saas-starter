"use client";

import { Button } from "@components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@components/ui/dropdown-menu";
import type { SavedPaymentMethod } from "@modules/billing/types";
import { EllipsisIcon, LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface PaymentMethodRowMenuProps {
  paymentMethod: SavedPaymentMethod;
  loading: boolean;
  onMakeDefault: (paymentMethodId: string) => void;
  onRemove: (paymentMethodId: string) => void;
}

export function PaymentMethodRowMenu({
  paymentMethod,
  loading,
  onMakeDefault,
  onRemove,
}: PaymentMethodRowMenuProps) {
  const t = useTranslations("settings.billing.paymentMethods");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          disabled={loading}
          aria-label={t("manageCard")}
        >
          {loading ? (
            <LoaderCircleIcon className="size-4 animate-spin" />
          ) : (
            <EllipsisIcon className="size-4" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {!paymentMethod.isDefault && (
          <DropdownMenuItem onClick={() => onMakeDefault(paymentMethod.id)}>
            {t("makeDefault")}
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          variant="destructive"
          disabled={paymentMethod.isDefault}
          onClick={() => onRemove(paymentMethod.id)}
        >
          {t("remove")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
