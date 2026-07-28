import type { ReactNode } from "react";

import { Card, CardContent } from "@components/ui/card";

export function AuthCard({ children }: { children: ReactNode }) {
  return (
    <Card>
      <CardContent className="py-6">{children}</CardContent>
    </Card>
  );
}
