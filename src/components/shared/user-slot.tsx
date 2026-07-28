"use client";

import { memo } from "react";

import { useAuthCache } from "@/src/auth/use-auth-cache";
import { UserAvatarMenu } from "@components/shared/user-avatar-menu";
import { Button } from "@components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

function AvatarSkeleton() {
  return <div className="h-9 w-9 animate-pulse rounded-full bg-accent/40" aria-hidden="true" />;
}

interface UserSlotProps {
  showSignInLink?: boolean;
}

export const UserSlot = memo(function UserSlot({ showSignInLink = true }: UserSlotProps) {
  const { user, hydrated } = useAuthCache();
  const pathname = usePathname();
  const t = useTranslations("nav");

  if (!hydrated) return <AvatarSkeleton />;

  if (user) return <UserAvatarMenu user={user} />;

  if (pathname.endsWith("/login") || !showSignInLink) {
    return null;
  }

  return (
    <Button variant="ghost" size="sm" asChild>
      <Link href="/login">{t("signIn")}</Link>
    </Button>
  );
});
