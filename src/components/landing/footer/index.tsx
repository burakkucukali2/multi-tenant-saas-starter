import { FOOTER_HREFS, FOOTER_STRUCTURE } from "@components/landing/footer/constants";
import { FooterLinkGroup } from "@components/landing/footer/footer-link-group";
import type { FooterGroupKey } from "@components/landing/footer/types";
import { BRAND_NAME, BrandLogo } from "@components/shared/brand-logo";
import { useTranslations } from "next-intl";

function FooterBrand({ tagline }: { tagline: string }) {
  return (
    <div className="md:col-span-1">
      <BrandLogo />
      <p className="text-xs leading-relaxed text-muted-foreground">{tagline}</p>
    </div>
  );
}

function FooterBottom({ year, allRightsReserved }: { year: number; allRightsReserved: string }) {
  return (
    <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-border pt-8 sm:flex-row sm:items-center">
      <p className="text-xs text-muted-foreground" suppressHydrationWarning>
        &copy; {year} {BRAND_NAME}. {allRightsReserved}
      </p>
    </div>
  );
}

export function Footer() {
  const t = useTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto max-w-container px-6 py-16">
        <div className="grid gap-12 md:grid-cols-5">
          <FooterBrand tagline={t("tagline")} />
          <div className="grid grid-cols-2 gap-8 md:col-span-4 md:grid-cols-4">
            {(Object.keys(FOOTER_STRUCTURE) as FooterGroupKey[]).map(group => (
              <FooterLinkGroup
                key={group}
                title={t(`groups.${group}`)}
                items={FOOTER_STRUCTURE[group].map(linkKey => ({
                  label: t(`links.${linkKey}`),
                  href: FOOTER_HREFS[linkKey] ?? "#",
                }))}
              />
            ))}
          </div>
        </div>
        <FooterBottom year={year} allRightsReserved={t("allRightsReserved")} />
      </div>
    </footer>
  );
}
