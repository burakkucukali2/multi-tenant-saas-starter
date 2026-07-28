"use client";

import { Button } from "@components/ui/button";
import { PlusIcon, UsersIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface MemberListHeaderProps {
  count: number;
  onAdd?: () => void;
  isAdding?: boolean;
}

export function MemberListHeader({ count, onAdd, isAdding = false }: MemberListHeaderProps) {
  const t = useTranslations("admin.workspaceDetailDialog");

  return (
    <div className="mb-2 flex items-center justify-between">
      <p className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
        <UsersIcon className="size-3.5" />
        {t("membersCount", { count })}
      </p>
      {onAdd && (
        <Button
          variant="outline"
          size="sm"
          className="h-7 gap-1 px-2 text-xs"
          onClick={onAdd}
          disabled={isAdding}
        >
          <PlusIcon className="size-3" />
          {t("addMember.addMember")}
        </Button>
      )}
    </div>
  );
}
