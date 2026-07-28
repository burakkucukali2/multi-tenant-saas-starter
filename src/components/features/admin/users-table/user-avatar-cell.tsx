"use client";

import { TableCell } from "@components/ui/table";
import { BanIcon, CircleAlertIcon, ShieldCheckIcon, Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";

interface UserAvatarCellProps {
  fullName: string | null;
  email: string;
  isAdmin: boolean;
  isBanned?: boolean;
  isDeleted?: boolean;
  hasProfile?: boolean;
  hasWorkspace?: boolean;
}

export function UserAvatarCell({ fullName, email, isAdmin, isBanned, isDeleted, hasProfile = true, hasWorkspace = true }: UserAvatarCellProps) {
  const t = useTranslations("admin.users.status");

  return (
    <TableCell>
      <div className="flex items-center gap-2">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold uppercase text-muted-foreground">
          {(fullName ?? email)[0]}
        </div>
        <div>
          <p className={`font-medium leading-none ${isDeleted ? "text-muted-foreground line-through" : ""}`}>
            {fullName ?? <span className="text-muted-foreground">—</span>}
          </p>
          {isDeleted && (
            <span className="mt-0.5 flex items-center gap-1 text-xs text-amber-600">
              <Trash2Icon className="size-3" />
              {t("deleted")}
            </span>
          )}
          {!isDeleted && isBanned && (
            <span className="mt-0.5 flex items-center gap-1 text-xs text-destructive">
              <BanIcon className="size-3" />
              {t("banned")}
            </span>
          )}
          {!isDeleted && !isBanned && isAdmin && (
            <span className="mt-0.5 flex items-center gap-1 text-xs text-primary">
              <ShieldCheckIcon className="size-3" />
              {t("admin")}
            </span>
          )}
          {!isDeleted && !hasProfile && (
            <span className="mt-0.5 flex items-center gap-1 text-xs text-orange-500">
              <CircleAlertIcon className="size-3" />
              {t("noProfile")}
            </span>
          )}
          {!isDeleted && hasProfile && !hasWorkspace && (
            <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <CircleAlertIcon className="size-3" />
              {t("noWorkspace")}
            </span>
          )}
        </div>
      </div>
    </TableCell>
  );
}
