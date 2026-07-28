import dynamic from "next/dynamic";
import { Suspense } from "react";

import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { HeroSection } from "@components/landing/hero";
import { LandingLayout } from "@components/landing/layout";
import { PricingSection } from "@components/landing/pricing";
import { PricingSectionFallback } from "@components/landing/pricing/pricing-section-fallback";

const FeaturesSection = dynamic(() =>
  import("@components/landing/features").then((m) => ({ default: m.FeaturesSection }))
);

const SocialProofSection = dynamic(() =>
  import("@components/landing/social-proof").then((m) => ({ default: m.SocialProofSection }))
);

const CTASection = dynamic(() =>
  import("@components/landing/cta").then((m) => ({ default: m.CTASection }))
);

const Footer = dynamic(() =>
  import("@components/landing/footer").then((m) => ({ default: m.Footer }))
);

type LandingPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: LandingPageProps) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "home" });
}

export default async function LandingPage() {
  return (
    <LandingLayout>
      <HeroSection />
      <FeaturesSection />
      <SocialProofSection />
      <Suspense fallback={<PricingSectionFallback />}>
        <PricingSection />
      </Suspense>
      <CTASection />
      <Footer />
    </LandingLayout>
  );
}
