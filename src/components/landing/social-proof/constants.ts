import { type StackLogoDefinition } from "@components/landing/social-proof/types";

export const TESTIMONIALS = [
  {
    quote:
      "We went from zero to a working multi-workspace SaaS in under a week. The auth and workspace setup alone saved us a month of work.",
    author: "Sarah Kim",
    role: "CTO, Formify",
    initials: "SK",
  },
  {
    quote:
      "The design system is genuinely good. It's not just a Shadcn clone — it has real thought behind the tokens and spacing.",
    author: "Marcus Webb",
    role: "Founder, Loopdesk",
    initials: "MW",
  },
  {
    quote:
      "I've tried four boilerplates this year. This is the first one where I didn't spend the first two days fighting the folder structure.",
    author: "Priya Nair",
    role: "Indie hacker",
    initials: "PN",
  },
] as const;

export const STACK_LOGOS: readonly StackLogoDefinition[] = [
  { id: "vercel", logoName: "vercel", width: 88, height: 76, logoClassName: "dark:invert" },
  { id: "supabase", logoName: "supabase", width: 140, height: 56, logoClassName: "dark:invert" },
  { id: "stripe", logoName: "stripe", width: 128, height: 56 },
  { id: "nextjs", logoName: "nextjs", width: 220, height: 48, logoClassName: "dark:invert" },
  { id: "tailwind", logoName: "tailwind", width: 88, height: 52 },
] satisfies readonly StackLogoDefinition[];
