import { ZapIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";

export const BRAND_NAME = "Launchpad";

export function BrandIcon({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={BRAND_NAME}
      className={`flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md bg-primary transition-opacity hover:opacity-80 ${className ?? ""}`}
    >
      <ZapIcon className="size-3.5 text-primary-foreground" aria-hidden="true" />
    </Link>
  );
}

export function BrandLogo() {
  return (
    <Link href="/" className="mb-4 flex items-center gap-2">
      <div className="flex size-7 items-center justify-center rounded-lg bg-primary">
        <ZapIcon className="size-4 text-primary-foreground" aria-hidden="true" />
      </div>
      <span className="text-sm font-semibold tracking-tight text-foreground">{BRAND_NAME}</span>
    </Link>
  );
}
