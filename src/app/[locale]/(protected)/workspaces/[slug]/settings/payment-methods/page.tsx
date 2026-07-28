import { redirect } from "next/navigation";

import { getPathname } from "@/i18n/navigation";

export default async function SettingsPaymentMethodsRedirectPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  redirect(
    getPathname({
      href: { pathname: "/workspaces/[slug]/billing/payment-methods", params: { slug } },
      locale,
    })
  );
}
