import * as React from "react";

import {
  tableBodyClass,
  tableContainerClass,
  tableHeaderClass,
  tableRowClass,
} from "@design-system/components/table";
import { cn } from "@lib/utils";

function DataTableContainer({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn(tableContainerClass, className)} {...props} />;
}

function DataTableHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn(tableHeaderClass, className)} {...props} />;
}

function DataTableBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn(tableBodyClass, className)} {...props} />;
}

function DataTableRow({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn(tableRowClass, className)} {...props} />;
}

export { DataTableContainer, DataTableHeader, DataTableBody, DataTableRow };
