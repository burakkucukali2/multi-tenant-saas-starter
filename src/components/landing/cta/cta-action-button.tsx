import { Button } from "@components/ui/button";
import Link from "next/link";

type CTAButtonVariant = "primary" | "secondary";

interface CTAActionButtonProps {
  label: string;
  href: string;
  variant: CTAButtonVariant;
}

export function CTAActionButton({ label, href, variant }: CTAActionButtonProps) {
  if (variant === "primary") {
    return (
      <Button size="lg" variant="secondary" className="h-11 w-full px-6 text-sm sm:w-auto" asChild>
        <Link href={href}>{label}</Link>
      </Button>
    );
  }

  return (
    <Button
      size="lg"
      variant="ghost"
      className="h-11 w-full px-6 text-sm text-background/70 hover:bg-background/10 hover:text-background sm:w-auto"
      asChild
    >
      <Link href={href}>{label}</Link>
    </Button>
  );
}
