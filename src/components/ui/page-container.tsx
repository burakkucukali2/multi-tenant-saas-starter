import * as React from "react";

import { workspaceContentClass } from "@design-system/layouts/workspace";
import { cn } from "@lib/utils";

function PageContainer({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn(workspaceContentClass, "max-w-6xl", className)} {...props} />;
}

export { PageContainer };
