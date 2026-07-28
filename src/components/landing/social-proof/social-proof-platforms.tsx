import { type SocialProofLogoItem } from "@components/landing/social-proof/types";
import { Logo } from "@components/ui/logo";

import { cn } from "@lib/utils";

interface SocialProofPlatformsProps {
  logos: SocialProofLogoItem[];
  className?: string;
}

export function SocialProofPlatforms({ logos, className }: SocialProofPlatformsProps) {
  return (
    <ul
      className={cn(
        "m-0 flex list-none flex-wrap items-center justify-center gap-x-12 gap-y-10 p-0 md:gap-x-20 md:gap-y-12",
        className
      )}
    >
      {logos.map(logo => (
        <li key={logo.id} className="flex min-h-13 items-center justify-center md:min-h-15">
          <Logo
            name={logo.logoName}
            width={logo.width}
            height={logo.height}
            alt={logo.alt}
            className={cn(
              "max-h-11 max-w-[min(100%,11rem)] opacity-100 md:max-h-14 md:max-w-[min(100%,13rem)]",
              logo.logoClassName
            )}
          />
        </li>
      ))}
    </ul>
  );
}
