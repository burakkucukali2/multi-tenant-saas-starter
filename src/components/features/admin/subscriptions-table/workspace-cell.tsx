import { memo } from "react";

import { TableCell } from "@components/ui/table";

interface WorkspaceCellProps {
  name: string;
  slug: string;
}

export const WorkspaceCell = memo(function WorkspaceCell({ name, slug }: WorkspaceCellProps) {
  return (
    <TableCell>
      <p className="font-medium leading-none">{name}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">/{slug}</p>
    </TableCell>
  );
});
