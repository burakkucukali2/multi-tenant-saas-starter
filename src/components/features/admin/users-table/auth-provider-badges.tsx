import { Badge } from "@components/ui/badge";
import { KeyRoundIcon, ChromeIcon, GithubIcon, TwitterIcon, FacebookIcon } from "lucide-react";

const PROVIDER_META: Record<string, { label: string; icon: React.ElementType }> = {
  email: { label: "Email", icon: KeyRoundIcon },
  google: { label: "Google", icon: ChromeIcon },
  github: { label: "GitHub", icon: GithubIcon },
  twitter: { label: "Twitter", icon: TwitterIcon },
  facebook: { label: "Facebook", icon: FacebookIcon },
};

function providerMeta(provider: string) {
  return PROVIDER_META[provider] ?? { label: provider, icon: KeyRoundIcon };
}

interface AuthProviderBadgesProps {
  providers: string[];
}

export function AuthProviderBadges({ providers }: AuthProviderBadgesProps) {
  const list = providers;
  return (
    <div className="flex flex-wrap gap-1">
      {list.map((p) => {
        const { label, icon: Icon } = providerMeta(p);
        return (
          <Badge key={p} variant="outline" className="gap-1">
            <Icon className="size-3" />
            {label}
          </Badge>
        );
      })}
    </div>
  );
}
