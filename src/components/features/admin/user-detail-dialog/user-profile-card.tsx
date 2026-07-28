"use client";

import { Badge } from "@components/ui/badge";
import type { AdminUserDetail } from "@modules/admin/types";
import { MailIcon, ShieldCheckIcon, Trash2Icon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

interface UserProfileCardProps {
  profile: AdminUserDetail["profile"];
  isAdmin: boolean;
}

export function UserProfileCard({ profile, isAdmin }: UserProfileCardProps) {
  const t = useTranslations("admin.userDetailDialog");
  const locale = useLocale();
  const isDeleted = !!profile.deleted_at;

  return (
    <div className="flex items-start gap-3 rounded-lg border border-border p-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold uppercase text-muted-foreground">
        {(profile.full_name ?? profile.email)[0]}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className={`font-medium ${isDeleted ? "text-muted-foreground line-through" : ""}`}>
            {profile.full_name ?? "—"}
          </p>
          {isDeleted && (
            <Badge variant="outline" className="border-amber-500/40 text-amber-600">
              <Trash2Icon className="mr-1 size-3" />
              {t("badges.softDeleted")}
            </Badge>
          )}
          {!isDeleted && isAdmin && (
            <Badge variant="secondary">
              <ShieldCheckIcon className="mr-1 size-3" />
              {t("badges.admin")}
            </Badge>
          )}
        </div>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MailIcon className="size-3" />
          {profile.email}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {t("profile.joined", { date: new Date(profile.created_at).toLocaleDateString(locale) })}
          {isDeleted && (
            <span className="ml-2 text-amber-600">
              · {t("profile.deleted", { date: new Date(profile.deleted_at!).toLocaleDateString(locale) })}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
