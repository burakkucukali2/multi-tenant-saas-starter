"use client";

import { useState, useTransition } from "react";

import { Button } from "@components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@components/ui/card";
import { Input } from "@components/ui/input";
import { toast } from "@lib/toast";
import { updateProfileAction } from "@modules/auth/auth.actions";
import { useTranslations } from "next-intl";

import { ChangePasswordSection } from "./change-password-section";
import { TwoFactorSection } from "./two-factor-section";
import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

interface SettingsProfileTabProps {
  currentUserFullName: string | null;
  currentUserEmail: string | undefined;
  hasPasswordProvider: boolean;
  twoFactorEnabled: boolean;
}

export function SettingsProfileTab({
  currentUserFullName,
  currentUserEmail,
  hasPasswordProvider,
  twoFactorEnabled,
}: SettingsProfileTabProps) {
  const t = useTranslations("settings.profile");
  const [fullName, setFullName] = useState(currentUserFullName ?? "");
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    startTransition(async () => {
      const result = await updateProfileAction({ fullName });
      if (result?.error) {
        toast.error(t("saveFailed"));
      } else {
        toast.success(t("saved"));
      }
    });
  };

  const isDirty = fullName !== (currentUserFullName ?? "");
  const isValid = fullName.trim().length >= 2;

  return (
    <div className="space-y-6">
      <SettingsTabTitleGroup title={t("title")} subtitle={t("description")} />

      <Card>
        <CardHeader>
          <CardTitle>{t("personalInfo")}</CardTitle>
          <CardDescription>{t("personalInfoDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="profile-full-name" className="text-sm font-medium">
              {t("fullName")}
            </label>
            <Input
              id="profile-full-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t("fullNamePlaceholder")}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-email" className="text-sm font-medium">
              {t("email")}
            </label>
            <Input
              id="profile-email"
              value={currentUserEmail ?? ""}
              readOnly
              className="text-muted-foreground"
            />
            <p className="text-xs text-muted-foreground">{t("emailDescription")}</p>
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          <Button onClick={handleSave} disabled={!isDirty || !isValid || isPending}>
            {isPending ? t("saving") : t("saveChanges")}
          </Button>
        </CardFooter>
      </Card>

      <SettingsTabTitleGroup title={t("security")} subtitle={t("securityDescription")} />

      {hasPasswordProvider && <ChangePasswordSection />}
      <TwoFactorSection initialEnabled={twoFactorEnabled} />
    </div>
  );
}
