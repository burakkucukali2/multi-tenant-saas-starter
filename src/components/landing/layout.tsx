import type { ReactNode } from "react";
import { LandingNav } from "./nav";

export function LandingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <LandingNav />
      <main>{children}</main>
    </div>
  );
}
