import { getTranslations } from "next-intl/server";

const NAV_LINKS = [
  { href: "#features", labelKey: "features" as const },
  { href: "#pricing", labelKey: "pricing" as const },
  { href: "#testimonials", labelKey: "testimonials" as const },
];

export async function LandingNavLinks() {
  const t = await getTranslations("nav");

  return (
    <nav className="hidden items-center gap-6 md:flex">
      {NAV_LINKS.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {t(link.labelKey)}
        </a>
      ))}
    </nav>
  );
}
