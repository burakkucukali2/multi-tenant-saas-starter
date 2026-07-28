import { LandingNavActions } from "@components/landing/nav/landing-nav-actions";
import { LandingNavBrand } from "@components/landing/nav/landing-nav-brand";
import { LandingNavLinks } from "@components/landing/nav/landing-nav-links";

export function LandingNav() {
  return (
    <header className="sticky top-0 z-fixed border-b border-border bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-container items-center justify-between gap-2 px-4 sm:px-6">
        <LandingNavBrand />
        <LandingNavLinks />
        <LandingNavActions />
      </div>
    </header>
  );
}
