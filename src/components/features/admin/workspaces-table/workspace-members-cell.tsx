"use client";

import { TableCell } from "@components/ui/table";
import { UsersIcon } from "lucide-react";

interface WorkspaceMembersCellProps {
  memberCount: number;
}

export function WorkspaceMembersCell({ memberCount }: WorkspaceMembersCellProps) {
  return (
    <TableCell className="text-center">
      <span className="flex items-center justify-center gap-1.5 tabular-nums">
        <UsersIcon className="size-3.5 text-muted-foreground" />
        {memberCount}
      </span>
    </TableCell>
  );
}
