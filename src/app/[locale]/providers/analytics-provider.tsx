"use client";

import { Suspense, useEffect } from "react";

import { identifyUser, resetUser, trackEvent } from "@lib/analytics";
import { useAuth } from "@modules/auth/hooks/use-auth";
import { usePathname, useSearchParams } from "next/navigation";

function PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      trackEvent("client_error", { message: event.message });
    };
    window.addEventListener("error", handleError);
    return () => window.removeEventListener("error", handleError);
  }, []);

  useEffect(() => {
    trackEvent("page_viewed", {
      path: pathname,
      search: searchParams.toString() || undefined,
      url: window.location.href,
    });
  }, [pathname, searchParams]);

  return null;
}

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      identifyUser(user.id, { $email: user.email });
    } else {
      resetUser();
    }
  }, [user]);

  return (
    <>
      <Suspense fallback={null}>
        <PageViewTracker />
      </Suspense>
      {children}
    </>
  );
}
