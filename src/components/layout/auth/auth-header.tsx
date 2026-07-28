import { BRAND_NAME } from "@components/shared/brand-logo";
import { Link } from "@/i18n/navigation";

function BrandIcon() {
  return (
    <Link
      href="/"
      aria-label={BRAND_NAME}
      className="mx-auto mb-4 flex size-10 cursor-pointer items-center justify-center rounded-xl bg-primary transition-opacity hover:opacity-80"
    >
      <svg
        className="size-5 text-primary-foreground"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    </Link>
  );
}

interface AuthHeaderProps {
  title: string;
  subtitle: string;
}

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <div className="mb-8 text-center">
      <BrandIcon />
      <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}
