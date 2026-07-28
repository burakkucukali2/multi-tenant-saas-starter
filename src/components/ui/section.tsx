import * as React from "react";
import { cn } from "@lib/utils";

function Section({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn("space-y-4", className)}
      {...props}
    />
  );
}

export { Section };
