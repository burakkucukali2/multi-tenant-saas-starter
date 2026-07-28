"use client";

import { PlatformAdminRoleBadge } from "@components/features/admin/platform-admins/platform-admin-role-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@components/ui/avatar";
import { getInitials } from "@lib/formatters/string";
import type { PlatformAdminRow } from "@modules/platform-admins/types";

interface PlatformAdminPreviewCardProps {
  admin: Pick<PlatformAdminRow, "full_name" | "email" | "role" | "avatar_url">;
}

export function PlatformAdminPreviewCard({ admin }: PlatformAdminPreviewCardProps) {
  const displayName = admin.full_name ?? admin.email;
  const fallbackLabel = getInitials(admin.full_name, admin.email);

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border p-3">
      <Avatar size="default" className="size-10 shrink-0">
        <AvatarImage src={admin.avatar_url ?? undefined} alt={displayName} />
        <AvatarFallback>{fallbackLabel}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 space-y-1">
        <p className="truncate font-medium">{admin.full_name ?? "—"}</p>
        <p className="truncate text-sm text-muted-foreground">{admin.email}</p>
        <PlatformAdminRoleBadge role={admin.role} />
      </div>
    </div>
  );
}
