import * as React from "react";

import { inputVariants } from "@design-system/components/input";
import { cn } from "@lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(inputVariants({ className }))}
      {...props}
    />
  );
}

export { Input };
