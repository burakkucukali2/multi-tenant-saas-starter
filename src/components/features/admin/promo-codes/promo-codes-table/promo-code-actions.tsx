"use client";

import { Button } from "@components/ui/button";
import type { AdminPromoCode } from "@modules/admin/types";
import { CheckCircle2Icon, PauseCircleIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";

interface PromoCodeActionsProps {
  promo: AdminPromoCode;
  isToggling: boolean;
  onToggle?: (promo: AdminPromoCode) => void;
  onDeleteRequest?: (id: string) => void;
  onEdit?: (promo: AdminPromoCode) => void;
}

export function PromoCodeActions({
  promo,
  isToggling,
  onToggle,
  onDeleteRequest,
  onEdit,
}: PromoCodeActionsProps) {
  const t = useTranslations("admin.promoCodes.actions");
  const ToggleIcon = promo.is_active ? PauseCircleIcon : CheckCircle2Icon;
  const toggleTitle = promo.is_active ? t("deactivate") : t("reactivate");

  if (!onToggle && !onDeleteRequest && !onEdit) {
    return null;
  }

  return (
    <div className="flex items-center justify-end gap-1">
      {onEdit && (
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 cursor-pointer"
        title={t("edit")}
        onClick={() => onEdit(promo)}
      >
        <PencilIcon className="size-4 text-muted-foreground" />
      </Button>
      )}
      {onToggle && (
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 cursor-pointer"
        title={toggleTitle}
        disabled={isToggling}
        onClick={() => onToggle(promo)}
      >
        <ToggleIcon className="size-4 text-muted-foreground" />
      </Button>
      )}
      {onDeleteRequest && (
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-destructive hover:text-destructive"
        title={t("delete")}
        onClick={() => onDeleteRequest(promo.id)}
      >
        <Trash2Icon className="size-4" />
      </Button>
      )}
    </div>
  );
}
