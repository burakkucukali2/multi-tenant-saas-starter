import * as React from "react";
import { cn } from "@lib/utils";

function FormSection({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("space-y-6", className)} {...props} />
  );
}

function FormField({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("space-y-1.5", className)} {...props} />
  );
}

function FormLabel({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      className={cn("block text-sm font-medium text-foreground", className)}
      {...props}
    />
  );
}

function FormDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      className={cn("text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

export { FormSection, FormField, FormLabel, FormDescription };
