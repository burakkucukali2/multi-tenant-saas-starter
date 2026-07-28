import { getTranslations } from "next-intl/server";

import type {
  FullNameValidationMessages,
  OnboardingValidationMessages,
} from "@lib/schemas/validation-messages";

export async function getOnboardingValidationMessages(): Promise<OnboardingValidationMessages> {
  const t = await getTranslations("auth.onboarding.validation");
  return {
    fullNameMin: t("fullNameMin"),
    fullNameMax: t("fullNameMax"),
    workspaceNameMin: t("workspaceNameMin"),
    workspaceNameMax: t("workspaceNameMax"),
  };
}

export async function getPlatformOnboardingValidationMessages(): Promise<FullNameValidationMessages> {
  const t = await getTranslations("auth.platformOnboarding.validation");
  return {
    fullNameMin: t("fullNameMin"),
    fullNameMax: t("fullNameMax"),
  };
}

export async function getProfileValidationMessages(): Promise<Pick<FullNameValidationMessages, "fullNameMin">> {
  const t = await getTranslations("settings.profile.validation");
  return {
    fullNameMin: t("fullNameMin"),
  };
}
