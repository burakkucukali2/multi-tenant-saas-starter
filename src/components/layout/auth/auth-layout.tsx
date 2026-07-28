import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
  maxWidth?: "sm" | "md";
}

export function AuthLayout({ children, maxWidth = "sm" }: AuthLayoutProps) {
  const widthClass = maxWidth === "md" ? "max-w-md" : "max-w-sm";

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div className={`relative w-full ${widthClass}`}>{children}</div>
    </div>
  );
}
