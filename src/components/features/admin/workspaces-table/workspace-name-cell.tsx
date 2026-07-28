"use client";

import { BanIcon } from "lucide-react";

import { TableCell } from "@components/ui/table";

interface WorkspaceNameCellProps {
  name: string;
  slug: string;
  isBanned?: boolean;
}

export function WorkspaceNameCell({ name, slug, isBanned }: WorkspaceNameCellProps) {
  return (
    <TableCell>
      <p className="font-medium leading-none">{name}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">/{slug}</p>
      {isBanned && (
        <span className="mt-0.5 flex items-center gap-1 text-xs text-destructive">
          <BanIcon className="size-3" />
          Banned
        </span>
      )}
    </TableCell>
  );
}
