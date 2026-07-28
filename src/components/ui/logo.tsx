import Image from "next/image";

import { cn } from "@lib/utils";

export interface LogoProps {
  name: string;
  className?: string;
  size?: number;
  width?: number;
  height?: number;
  alt?: string;
}

const LOGO_REGISTRY: Record<string, string> = {
  vercel: "/logos/vercel.svg",
  supabase: "/logos/supabase.svg",
  stripe: "/logos/stripe.svg",
  nextjs: "/logos/nextjs.svg",
  tailwind: "/logos/tailwind.svg",
  slack: "/logos/slack.svg",
  discord: "/logos/discord.svg",
};

export function Logo({ name, className, size = 24, width, height, alt }: LogoProps) {
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const src = LOGO_REGISTRY[key];

  if (!src) {
    return null;
  }

  const w = width ?? size;
  const h = height ?? size;

  return (
    <Image
      src={src}
      alt={alt ?? name}
      width={w}
      height={h}
      className={cn("h-auto w-auto object-contain", className)}
    />
  );
}
