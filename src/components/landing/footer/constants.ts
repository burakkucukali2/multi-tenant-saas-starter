import type { FooterGroupKey } from "@components/landing/footer/types";

export const LINKS = {
  Product: [
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "Changelog", href: "#" },
    { label: "Roadmap", href: "#" },
  ],
  Developers: [
    { label: "Documentation", href: "#" },
    { label: "GitHub", href: "https://github.com" },
    { label: "API Reference", href: "#" },
    { label: "Status", href: "#" },
  ],
  Company: [
    { label: "About", href: "#" },
    { label: "Blog", href: "#" },
    { label: "Careers", href: "#" },
    { label: "Contact", href: "mailto:hello@launchpad.dev" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookie Policy", href: "#" },
  ],
} as const;

export const FOOTER_HREFS: Record<string, string> = {
  features: "#features",
  pricing: "#pricing",
  changelog: "#",
  roadmap: "#",
  documentation: "#",
  github: "https://github.com",
  apiReference: "#",
  status: "#",
  about: "#",
  blog: "#",
  careers: "#",
  contact: "mailto:hello@launchpad.dev",
  privacyPolicy: "/privacy",
  termsOfService: "/terms",
  cookiePolicy: "#",
};

export const FOOTER_STRUCTURE: Record<FooterGroupKey, string[]> = {
  Product: ["features", "pricing", "changelog", "roadmap"],
  Developers: ["documentation", "github", "apiReference", "status"],
  Company: ["about", "blog", "careers", "contact"],
  Legal: ["privacyPolicy", "termsOfService", "cookiePolicy"],
};
