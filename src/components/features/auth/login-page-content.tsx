"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react";

import { useRouter } from "@/i18n/navigation";
import { parseLoginConfirmationNotice } from "@lib/auth/login-confirmation-params";
import { AuthNotice } from "@components/features/auth/auth-notice";
import { browserAuthService } from "@services/browser";
import { useTranslations } from "next-intl";

type LoginPageContentProps = {
  children: React.ReactNode;
};

function readLoginConfirmationNoticeType(): "success" | "error" | null {
  return (
    parseLoginConfirmationNotice(window.location.search, window.location.hash)?.type ?? null
  );
}

function subscribeToLoginUrl(onStoreChange: () => void) {
  window.addEventListener("popstate", onStoreChange);
  window.addEventListener("hashchange", onStoreChange);
  return () => {
    window.removeEventListener("popstate", onStoreChange);
    window.removeEventListener("hashchange", onStoreChange);
  };
}

export function LoginPageContent({ children }: LoginPageContentProps) {
  const t = useTranslations("auth.login");
  const router = useRouter();
  const urlNoticeType = useSyncExternalStore(
    subscribeToLoginUrl,
    readLoginConfirmationNoticeType,
    () => null
  );
  const [latchedNoticeType, setLatchedNoticeType] = useState<"success" | "error" | null>(null);
  const [dismissed, setDismissed] = useState(false);

  if (urlNoticeType !== null && latchedNoticeType === null) {
    setLatchedNoticeType(urlNoticeType);
  }

  const noticeType = dismissed ? null : latchedNoticeType;

  useLayoutEffect(() => {
    if (!latchedNoticeType) {
      return;
    }

    if (latchedNoticeType === "success") {
      void browserAuthService.signOut();
    }

    router.replace("/login");

    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [router, latchedNoticeType]);

  const dismissNotice = () => setDismissed(true);

  return (
    <div className="flex w-full flex-col gap-4">
      {noticeType ? (
        <AuthNotice
          type={noticeType}
          message={noticeType === "success" ? t("emailConfirmed") : t("confirmationError")}
        />
      ) : null}
      {Children.map(children, child =>
        isValidElement<{ onDismissConfirmationNotice?: () => void }>(child)
          ? cloneElement(child, { onDismissConfirmationNotice: dismissNotice })
          : child
      )}
    </div>
  );
}
