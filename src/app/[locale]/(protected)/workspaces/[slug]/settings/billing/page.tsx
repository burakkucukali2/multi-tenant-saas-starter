import { redirect } from "@/i18n/navigation";

export default async function SettingsBillingRedirectPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ checkout?: string }>;
}) {
  const { locale, slug } = await params;
  const { checkout } = await searchParams;

  redirect({
    href: {
      pathname: "/workspaces/[slug]/billing/subscription",
      params: { slug },
      ...(checkout ? { query: { checkout } } : {}),
    },
    locale,
  });
}
