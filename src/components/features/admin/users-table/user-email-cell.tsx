"use client";

import { TableCell } from "@components/ui/table";
import { MailIcon } from "lucide-react";

interface UserEmailCellProps {
  email: string;
}

export function UserEmailCell({ email }: UserEmailCellProps) {
  return (
    <TableCell className="text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <MailIcon className="size-3.5 shrink-0" />
        {email}
      </span>
    </TableCell>
  );
}
